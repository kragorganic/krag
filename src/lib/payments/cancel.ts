import { getDb } from "../db";

// Only the first transition out of PENDING can return reserved inventory.
export async function cancelPendingPayment(id: string, reason: string) {
  await getDb().$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: { id, paymentMethod: { in: ["ESEWA", "KHALTI"] }, paymentStatus: "PENDING", status: "PENDING" },
      data: { status: "CANCELLED", paymentStatus: "FAILED", cancellationReason: reason },
    });
    if (!updated.count) return;
    await tx.payment.updateMany({ where: { orderId: id }, data: { status: "FAILED" } });
    const items = await tx.orderItem.findMany({ where: { orderId: id } });
    for (const item of items) {
      if (!item.productVariantId) continue;
      const variant = await tx.productVariant.update({
        where: { id: item.productVariantId },
        data: { stock: { increment: item.quantity } },
      });
      await tx.inventoryLog.create({
        data: {
          productVariantId: variant.id,
          changeQuantity: item.quantity,
          previousStock: variant.stock - item.quantity,
          newStock: variant.stock,
          reason: "RETURN",
          notes: reason,
        },
      });
    }
    const redemptions = await tx.discountRedemption.findMany({ where: { orderId: id } });
    for (const redemption of redemptions) {
      await tx.discount.update({
        where: { id: redemption.discountId },
        data: { usedCount: { decrement: 1 } },
      });
    }
    await tx.discountRedemption.deleteMany({ where: { orderId: id } });
  });
}
