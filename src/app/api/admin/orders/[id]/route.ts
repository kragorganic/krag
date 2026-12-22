import { Prisma } from "@prisma/client";
import { z } from "zod";
import { apiError } from "@/lib/api-error";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await props.params;

    const order = await getDb().order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: { select: { slug: true, images: { take: 1 } } },
          },
        },
        payments: true,
        shipments: true,
        redemptions: { include: { discount: true } },
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    if (!order) {
      return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, order });
  } catch (err: unknown) {
    return apiError(err, "Failed to load order details");
  }
}

const orderChanges = z.object({
  updatedAt: z.iso.datetime().optional(),
  status: z.enum(["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]).optional(),
  fulfillmentStatus: z.enum(["UNFULFILLED", "PARTIALLY_FULFILLED", "FULFILLED"]).optional(),
  carrier: z.string().trim().optional(),
  trackingNumber: z.string().trim().optional(),
  cancellationReason: z.string().trim().optional(),
});

function conflict() {
  return NextResponse.json(
    { success: false, message: "This order changed. Reload it to see the latest details before saving." },
    { status: 409 }
  );
}

export async function PATCH(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await props.params;
    const parsed = orderChanges.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, message: "Check the order details." }, { status: 400 });
    }
    const { status, paymentStatus, fulfillmentStatus, carrier, trackingNumber, cancellationReason, updatedAt } = parsed.data;

    const existingOrder = await getDb().order.findUnique({
      where: { id },
      select: {
        orderNumber: true, status: true, paymentStatus: true, fulfillmentStatus: true, updatedAt: true,
        shipments: {
          orderBy: { createdAt: "desc" }, take: 1,
          select: { id: true, carrier: true, trackingNumber: true, shippedAt: true },
        },
      },
    });
    if (!existingOrder) {
      return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
    }
    if (updatedAt && existingOrder.updatedAt.toISOString() !== updatedAt) return conflict();

    const previous = existingOrder.shipments[0];
    const nextCarrier = carrier ?? previous?.carrier ?? "";
    const nextTracking = trackingNumber ?? previous?.trackingNumber ?? "";
    const shipmentChanged = nextCarrier !== (previous?.carrier ?? "") ||
      nextTracking !== (previous?.trackingNumber ?? "") ||
      (previous && fulfillmentStatus && fulfillmentStatus !== existingOrder.fulfillmentStatus);
    const shipment = {
      carrier: nextCarrier || null,
      trackingNumber: nextTracking || null,
      status: (fulfillmentStatus ?? existingOrder.fulfillmentStatus) === "FULFILLED" ? "DELIVERED" : "IN_TRANSIT",
      shippedAt: previous?.shippedAt ?? new Date(),
    };

    const updated = await getDb().$transaction(async (tx) => {
      // Guard against concurrent saves before changing shipment or inventory.
      const orderUpdated = await tx.order.update({
        where: { id, updatedAt: existingOrder.updatedAt },
        data: {
          status, paymentStatus, fulfillmentStatus, cancellationReason,
          shipments: shipmentChanged
            ? previous
              ? { update: { where: { id: previous.id }, data: shipment } }
              : { create: shipment }
            : undefined,
        },
        select: {
          id: true, status: true, paymentStatus: true, fulfillmentStatus: true,
          cancellationReason: true, updatedAt: true,
        },
      });

      if (status === "CANCELLED" && existingOrder.status !== "CANCELLED") {
        const items = await tx.orderItem.findMany({
          where: { orderId: id },
          select: { productVariantId: true, quantity: true },
          orderBy: { productVariantId: "asc" },
        });
        const logs: Prisma.InventoryLogCreateManyInput[] = [];
        for (const item of items) {
          if (!item.productVariantId) continue;
          const variant = await tx.productVariant.update({
            where: { id: item.productVariantId },
            data: { stock: { increment: item.quantity } },
            select: { stock: true },
          });
          logs.push({
            productVariantId: item.productVariantId,
            changeQuantity: item.quantity,
            previousStock: variant.stock - item.quantity,
            newStock: variant.stock,
            reason: "RETURN",
            notes: "Restocked due to Order " + existingOrder.orderNumber + " cancellation",
            createdByAdminId: admin.id,
          });
        }
        if (logs.length) await tx.inventoryLog.createMany({ data: logs });
      }

      // Audit Log
      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          action: "UPDATE_ORDER_STATUS",
          entityType: "ORDER",
          entityId: id,
          details: JSON.stringify({
            orderNumber: existingOrder.orderNumber,
            fromStatus: existingOrder.status,
            toStatus: status || existingOrder.status,
            paymentStatus: paymentStatus || existingOrder.paymentStatus,
            fulfillmentStatus: fulfillmentStatus || existingOrder.fulfillmentStatus,
          }),
        },
      });

      return orderUpdated;
    }, { timeout: 15000 });

    return NextResponse.json({ success: true, order: updated });
  } catch (err: unknown) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") return conflict();
    return apiError(err, "Failed to update order status");
  }
}
