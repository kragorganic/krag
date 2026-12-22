import { NextRequest, NextResponse } from "next/server";
import { cancelPendingPayment } from "@/lib/payments/cancel";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("orderId");
  if (id && req.cookies.get("krag_checkout")?.value === id) {
    await cancelPendingPayment(id, "Payment cancelled at the gateway");
  }
  return NextResponse.redirect(new URL("/checkout?error=payment_failed", req.url), 303);
}

export const POST = GET;
