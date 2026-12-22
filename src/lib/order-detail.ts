import type { Prisma } from "@prisma/client";
import { z } from "zod";

export const detailRelations = {
  items: {
    select: {
      id: true, productName: true, variantName: true, sku: true,
      quantity: true, price: true, subtotal: true,
    },
  },
  shipments: {
    orderBy: { createdAt: "desc" }, take: 1,
    select: { carrier: true, trackingNumber: true },
  },
} satisfies Prisma.OrderInclude;

export type OrderDetail = Prisma.OrderGetPayload<{ include: typeof detailRelations }>;

// A status update never replaces the order snapshot or its purchased items.
const savedStatus = z.object({
  id: z.string(),
  status: z.string(),
  paymentStatus: z.string(),
  fulfillmentStatus: z.string(),
  cancellationReason: z.string().nullable(),
  updatedAt: z.coerce.date(),
});

export function applyOrderUpdate(order: OrderDetail, response: unknown): OrderDetail {
  const saved = savedStatus.parse(response);
  if (saved.id !== order.id) throw new Error("Unexpected order ID");
  return { ...order, ...saved };
}
