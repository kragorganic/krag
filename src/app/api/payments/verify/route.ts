import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getPaymentProvider } from "@/lib/payments";
import { paymentMethods } from "@/lib/payments/config";

export async function GET(req: NextRequest) {
  const failed = () => NextResponse.redirect(new URL("/checkout?error=payment_failed", req.url), 303);
  try {
    const params = req.nextUrl.searchParams;
    const encodedData = params.get("data")?.replaceAll(" ", "+");
    const pidx = params.get("pidx");
    const method = encodedData ? "ESEWA" : "KHALTI";
    if (!paymentMethods()[method]) return failed();
    const transactionId = encodedData
      ? JSON.parse(Buffer.from(encodedData, "base64").toString("utf8")).transaction_uuid
      : pidx;
    if (!transactionId || typeof transactionId !== "string") return failed();

    const payment = await getDb().payment.findFirst({
      where: { paymentMethod: method, transactionId, status: "PENDING" },
      include: { order: true },
    });
    if (!payment || payment.order.paymentMethod !== method) return failed();
    const order = payment.order;
    const result = await getPaymentProvider(method).verifyPayment({
      orderId: order.id, encodedData, transactionId, pidx: pidx ?? undefined,
    });

    // Untrusted or inconclusive callbacks must never cancel or restock an order.
    if (!result.success || result.status !== "PAID" || result.amount !== order.total) return failed();
    const confirmed = await getDb().$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id: order.id, paymentStatus: "PENDING", status: "PENDING", total: result.amount },
        data: { paymentStatus: "PAID", status: "PROCESSING" },
      });
      if (!updated.count) return false;
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "SUCCESS",
          transactionId: result.transactionId,
          providerData: JSON.stringify(result.providerRaw),
        },
      });
      await tx.auditLog.create({
        data: {
          action: "PAYMENT_VERIFIED",
          entityType: "ORDER",
          entityId: order.id,
          details: JSON.stringify({ method, transactionId: result.transactionId, amount: order.total }),
        },
      });
      return true;
    });
    if (!confirmed) return failed();
    const success = new URL("/checkout/success", req.url);
    success.searchParams.set("orderNumber", order.orderNumber);
    return NextResponse.redirect(success, 303);
  } catch {
    return failed();
  }
}

export const POST = GET;
