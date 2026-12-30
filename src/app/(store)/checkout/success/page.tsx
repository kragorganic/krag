import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import React from "react";
import Link from "next/link";
import { CheckCircle2, Truck, Package, ArrowRight, ShieldCheck } from "lucide-react";
import { getDb } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { ClearCartOnMount } from "@/components/cart/ClearCartOnMount";

interface SuccessPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function OrderSuccessPage(props: SuccessPageProps) {
  const searchParams = await props.searchParams;
  const orderNumber = typeof searchParams.orderNumber === "string" ? searchParams.orderNumber : null;
  const checkoutId = (await cookies()).get("krag_checkout")?.value;
  const user = await getCurrentUser();
  if (!orderNumber || (!user && !checkoutId)) notFound();
  const order = await getDb().order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });
  if (!order || (order.id !== checkoutId && (!user || user.id !== order.userId)) ||
      order.status === "CANCELLED" || (order.paymentMethod !== "COD" && order.paymentStatus !== "PAID")) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <ClearCartOnMount />
      <div className="atelier-card rounded-3xl p-8 sm:p-12 text-center">
        {/* Success Icon */}
        <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
          Order Confirmed
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#f5efe6] mt-1.5 mb-3">
          Thank You For Your Order!
        </h1>
        <p className="text-sm text-[#b8afa2] max-w-md mx-auto leading-relaxed">
          We&apos;ve received your order and our laboratory packaging team will begin preparing your pure botanical supplements.
        </p>

          <div className="mt-8 text-left bg-[#0e0c0a] border border-white/[0.08] rounded-2xl p-6 space-y-6">
            {/* Header info */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div>
                <span className="text-xs text-[#7d7468]">Order Reference</span>
                <p className="font-serif text-lg font-bold text-[#e7be82]">
                  {order.orderNumber}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 bg-[#d9a760]/12 text-[#e7be82] border border-[#d9a760]/30 text-xs font-bold rounded-full">
                  Status: {order.status}
                </span>
                <span
                  className={`px-3 py-1 text-xs font-bold rounded-full border ${
                    order.paymentStatus === "PAID"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
                      : "bg-amber-500/15 text-amber-300 border-amber-500/25"
                  }`}
                >
                  Payment: {order.paymentStatus}
                </span>
              </div>
            </div>

            {/* Items summary */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#f5efe6] uppercase tracking-wider">
                Items Purchased ({order.items.length})
              </span>
              <div className="divide-y divide-white/[0.08] text-xs">
                {order.items.map((item) => (
                  <div key={item.id} className="py-2.5 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-[#f5efe6]">{item.productName}</p>
                      <p className="text-[#b8afa2]">{item.variantName} &times; {item.quantity}</p>
                    </div>
                    <span className="font-semibold text-[#e7be82]">
                      {formatPrice(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals & Delivery Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/[0.08] text-xs">
              <div>
                <div className="flex items-center space-x-1.5 text-[#f5efe6] font-bold mb-1">
                  <Truck className="w-3.5 h-3.5 text-[#d9a760]" />
                  <span>Delivery Address</span>
                </div>
                <p className="text-[#b8afa2] leading-relaxed">
                  {order.shippingFullName} <br />
                  {order.shippingAddress1} {order.shippingAddress2 && `, ${order.shippingAddress2}`} <br />
                  {order.shippingCity}, {order.shippingState} {order.shippingPostalCode} <br />
                  Phone: {order.shippingPhone}
                </p>
              </div>

              <div>
                <div className="flex items-center space-x-1.5 text-[#f5efe6] font-bold mb-1">
                  <Package className="w-3.5 h-3.5 text-[#d9a760]" />
                  <span>Payment &amp; Financials</span>
                </div>
                <div className="space-y-1 text-[#b8afa2]">
                  <div className="flex justify-between">
                    <span>Payment Method:</span>
                    <strong className="text-[#f5efe6]">{order.paymentMethod}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{formatPrice(order.subtotal)}</span>
                  </div>
                  {order.discountTotal > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount:</span>
                      <span>-{formatPrice(order.discountTotal)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>{order.shippingTotal === 0 ? "FREE" : formatPrice(order.shippingTotal)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-[#e7be82] pt-1 border-t border-white/[0.08]">
                    <span>Total Paid/Due:</span>
                    <span>{formatPrice(order.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/account/orders"
            className="w-full sm:w-auto px-6 py-3 bg-[#d9a760] hover:bg-[#e7be82] text-[#110e0a] font-bold text-xs rounded-xl transition-colors flex items-center justify-center space-x-2"
          >
            <span>View Order History</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto px-6 py-3 bg-white/[0.05] hover:bg-white/[0.10] border border-white/[0.12] text-[#f5efe6] font-semibold text-xs rounded-xl transition-colors"
          >
            Continue Shopping
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-white/[0.08] flex items-center justify-center space-x-2 text-[11px] text-[#7d7468]">
          <ShieldCheck className="w-4 h-4 text-[#d9a760]" />
          <span>Keep your order reference for delivery enquiries.</span>
        </div>
      </div>
    </div>
  );
}
