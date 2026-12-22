import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { applyOrderUpdate, type OrderDetail } from "../src/lib/order-detail";
import { PATCH } from "../src/app/api/admin/orders/[id]/route";

const mocks = vi.hoisted(() => ({
  read: vi.fn(), update: vi.fn(), audit: vi.fn(), items: vi.fn(), stock: vi.fn(), logs: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ requireAdmin: async () => ({ id: "admin" }) }));
vi.mock("@/lib/api-error", () => ({ apiError: (e: unknown) => { throw e; } }));
vi.mock("@/lib/db", () => ({
  getDb: () => ({
    order: { findUnique: mocks.read },
    $transaction: async (run: (tx: unknown) => unknown) => run({
      order: { update: mocks.update },
      orderItem: { findMany: mocks.items },
      productVariant: { update: mocks.stock },
      inventoryLog: { createMany: mocks.logs },
      auditLog: { create: mocks.audit },
    }),
  }),
}));

const initial = {
  id: "o1", orderNumber: "TEST-1", status: "PENDING", paymentStatus: "PENDING",
  fulfillmentStatus: "UNFULFILLED", cancellationReason: null, updatedAt: new Date(1000),
  shipments: [], items: [{ id: "line1", productName: "Tea", quantity: 2 }], total: 780,
} as unknown as OrderDetail;

function save(changes: object) {
  return PATCH(new NextRequest("http://localhost/api/admin/orders/o1", {
    method: "PATCH", body: JSON.stringify({ updatedAt: initial.updatedAt, ...changes }),
  }), { params: Promise.resolve({ id: initial.id }) });
}

describe("admin order updates", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.read.mockResolvedValue(initial);
    mocks.update.mockImplementation(({ data, select }) => {
      // Prisma ignores undefined fields on update.
      const changes = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
      const row: Record<string, unknown> = { ...initial, ...changes, updatedAt: new Date(2000) };
      return Object.fromEntries(Object.keys(select).map(field => [field, row[field]]));
    });
  });

  it("keeps purchased lines and totals after a status-only save", async () => {
    const res = await save({ status: "PROCESSING", paymentStatus: "PAID", fulfillmentStatus: "FULFILLED" });
    const result = await res.json();
    expect(result.success).toBe(true);
    expect(result.order.items).toBeUndefined();
    const next = applyOrderUpdate(initial, result.order);
    expect(next.items).toHaveLength(1);
    expect(next.items.map(i => i.productName)).toEqual(["Tea"]);
    expect(next.total).toBe(780);
    expect(next.updatedAt).toEqual(new Date(2000));
    expect(next.status).toBe("PROCESSING");
    expect(mocks.update.mock.calls[0][0].data.shipments).toBeUndefined();
    expect(mocks.audit).toHaveBeenCalledOnce();
    expect(mocks.stock).not.toHaveBeenCalled();
  });

  it("rejects a stale save without writing an audit or restocking", async () => {
    expect((await save({ status: "CANCELLED", updatedAt: new Date(0) })).status).toBe(409);
    expect(mocks.update).not.toHaveBeenCalled();
    expect(mocks.audit).not.toHaveBeenCalled();
    expect(mocks.stock).not.toHaveBeenCalled();
  });

  it("restocks once on cancellation and ignores subsequent cancelled status saves", async () => {
    mocks.items.mockResolvedValue([{ productVariantId: "v1", quantity: 2 }]);
    mocks.stock.mockResolvedValue({ stock: 5 });
    await save({ status: "CANCELLED", cancellationReason: "Test" });
    mocks.read.mockResolvedValueOnce({ ...initial, status: "CANCELLED" });
    await save({ status: "CANCELLED", cancellationReason: "Test" });
    expect(mocks.stock).toHaveBeenCalledOnce();
    expect(mocks.logs).toHaveBeenCalledWith({ data: [expect.objectContaining({ previousStock: 3, newStock: 5 })] });
  });

  it("rejects unrelated or malformed status responses", () => {
    expect(() => applyOrderUpdate(initial, { ...initial, id: "o2" })).toThrow();
    expect(() => applyOrderUpdate(initial, {})).toThrow();
  });
});
