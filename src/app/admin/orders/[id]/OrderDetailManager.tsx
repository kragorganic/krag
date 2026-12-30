"use client";

import React, { useState } from "react";
import Link from "next/link";
import { applyOrderUpdate, type OrderDetail } from "@/lib/order-detail";
import { formatPrice, formatDateTime } from "@/lib/utils";
import {
  ArrowLeft,
  Truck,
  Package,
  User,
  ShieldCheck,
  Check,
  AlertCircle,
} from "lucide-react";

interface OrderDetailManagerProps {
  order: OrderDetail;
}

export function OrderDetailManager({ order: initialOrder }: OrderDetailManagerProps) {
  const [order, setOrder] = useState(initialOrder);

  // Form states
  const [status, setStatus] = useState(initialOrder.status);
  const [paymentStatus, setPaymentStatus] = useState(initialOrder.paymentStatus);
  const [fulfillmentStatus, setFulfillmentStatus] = useState(initialOrder.fulfillmentStatus);
  const [carrier, setCarrier] = useState(initialOrder.shipments[0]?.carrier || "");
  const [trackingNumber, setTrackingNumber] = useState(initialOrder.shipments[0]?.trackingNumber || "");
  const [cancellationReason, setCancellationReason] = useState(initialOrder.cancellationReason || "");

  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUpdating) return;
    setIsUpdating(true);
    setMessage(null);

    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          updatedAt: order.updatedAt,
          status,
          paymentStatus,
          fulfillmentStatus,
          carrier: carrier.trim(),
          trackingNumber: trackingNumber.trim(),
          cancellationReason: status === "CANCELLED" ? cancellationReason : undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setOrder(applyOrderUpdate(order, data.order));
        setMessage({ text: "Order details updated successfully!", isError: false });
      } else {
        setMessage({ text: data.message || "Failed to update order.", isError: true });
      }
    } catch {
      setMessage({ text: "Could not confirm the update. Reload this order before retrying.", isError: true });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div className="flex items-center space-x-3">
          <Link
            href="/admin/orders"
            aria-label="Back to orders"
            className="p-2 bg-white/[0.05] border border-white/[0.12] rounded-xl hover:bg-white/[0.10] text-[#b8afa2]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-serif text-2xl font-semibold text-[#f5efe6]">
                Order {order.orderNumber}
              </h1>
              <span className="px-2.5 py-0.5 bg-[#d9a760]/15 text-[#e7be82] border border-[#d9a760]/30 font-bold text-xs rounded-full">
                {order.status}
              </span>
            </div>
            <p className="text-xs text-[#b8afa2]">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Customer Info & Line Items */}
        <div className="lg:col-span-8 space-y-6">
          {/* Purchased Line Items */}
          <div className="atelier-card rounded-2xl p-6 space-y-4">
            <h2 className="font-serif text-base font-semibold text-[#f5efe6] flex items-center space-x-2 border-b border-white/[0.08] pb-3">
              <Package className="w-4 h-4 text-[#d9a760]" />
              <span>Purchased Line Items ({order.items.length})</span>
            </h2>

            <div className="divide-y divide-white/[0.08] text-xs">
              {order.items.map((item) => (
                <div key={item.id} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-sm text-[#f5efe6]">{item.productName}</p>
                    <p className="text-[#b8afa2]">
                      {item.variantName} &bull; SKU: <span className="font-mono">{item.sku}</span>
                    </p>
                    <p className="text-[#7d7468]">
                      {formatPrice(item.price)} &times; {item.quantity}
                    </p>
                  </div>
                  <span className="font-serif font-bold text-sm text-[#e7be82]">
                    {formatPrice(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            {/* Financial Summary */}
            <div className="pt-4 border-t border-white/[0.08] space-y-1.5 text-xs text-[#b8afa2]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#f5efe6]">{formatPrice(order.subtotal)}</span>
              </div>
              {order.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-400 font-medium">
                  <span>Promotional Discount</span>
                  <span>-{formatPrice(order.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping Total</span>
                <span>{order.shippingTotal === 0 ? "FREE" : formatPrice(order.shippingTotal)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-[#e7be82] pt-2 border-t border-white/[0.08]">
                <span>Grand Total</span>
                <span className="font-serif text-base">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Customer & Delivery Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="atelier-card rounded-2xl p-6 space-y-2 text-xs">
              <h3 className="font-serif text-sm font-semibold text-[#f5efe6] flex items-center space-x-1.5 border-b border-white/[0.08] pb-2">
                <User className="w-4 h-4 text-[#d9a760]" />
                <span>Customer Contact</span>
              </h3>
              <p className="font-semibold text-[#f5efe6]">{order.shippingFullName}</p>
              <p className="text-[#b8afa2]">{order.guestEmail}</p>
              <p className="text-[#b8afa2]">{order.shippingPhone}</p>
              {order.userId ? (
                <span className="inline-block mt-2 px-2 py-0.5 bg-[#d9a760]/15 text-[#e7be82] border border-[#d9a760]/25 font-semibold text-[10px] rounded">
                  Registered Account Member
                </span>
              ) : (
                <span className="inline-block mt-2 px-2 py-0.5 bg-white/[0.06] text-[#b8afa2] font-semibold text-[10px] rounded">
                  Guest Checkout
                </span>
              )}
            </div>

            <div className="atelier-card rounded-2xl p-6 space-y-2 text-xs">
              <h3 className="font-serif text-sm font-semibold text-[#f5efe6] flex items-center space-x-1.5 border-b border-white/[0.08] pb-2">
                <Truck className="w-4 h-4 text-[#d9a760]" />
                <span>Destination Address</span>
              </h3>
              <p className="text-[#b8afa2] leading-relaxed">
                {order.shippingAddress1} {order.shippingAddress2 && `, ${order.shippingAddress2}`} <br />
                {order.shippingCity}, {order.shippingState} {order.shippingPostalCode} <br />
                {order.shippingCountry}
              </p>
              {order.notes && (
                <div className="mt-3 p-2.5 bg-[#0e0c0a] border border-white/[0.08] rounded-lg text-[11px] text-[#b8afa2]">
                  <strong className="text-[#f5efe6]">Delivery Notes:</strong> {order.notes}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Order Status Management Form */}
        <div className="lg:col-span-4 atelier-card rounded-2xl p-6 space-y-6">
          <h2 className="font-serif text-base font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-3">
            Status &amp; Tracking Operations
          </h2>

          <form onSubmit={handleUpdate} aria-busy={isUpdating} className="text-xs">
            <fieldset disabled={isUpdating} className="space-y-4">
              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Order Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 atelier-input rounded-xl font-semibold"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="CANCELLED">CANCELLED (Auto-Restocks Inventory)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Payment Status</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="w-full px-3 py-2 atelier-input rounded-xl font-semibold"
                >
                  <option value="PENDING">PENDING (Unpaid / COD Balance)</option>
                  <option value="PAID">PAID</option>
                  <option value="FAILED">FAILED</option>
                  <option value="REFUNDED">REFUNDED</option>
                </select>
                <span className="text-[10px] text-[#7d7468] mt-1 block">
                  Method: <strong className="text-[#b8afa2]">{order.paymentMethod}</strong>
                </span>
              </div>

              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Fulfillment Status</label>
                <select
                  value={fulfillmentStatus}
                  onChange={(e) => setFulfillmentStatus(e.target.value)}
                  className="w-full px-3 py-2 atelier-input rounded-xl font-semibold"
                >
                  <option value="UNFULFILLED">UNFULFILLED</option>
                  <option value="PARTIALLY_FULFILLED">PARTIALLY_FULFILLED</option>
                  <option value="FULFILLED">FULFILLED</option>
                </select>
              </div>

              <div className="border-t border-white/[0.08] pt-3">
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Logistics Courier</label>
                <input
                  type="text"
                  value={carrier}
                  onChange={(e) => setCarrier(e.target.value)}
                  placeholder="e.g. Sundar Express, Aramex, Nepal Post"
                  className="w-full px-3 py-2 atelier-input rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Tracking Number / Airway Bill</label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="e.g. SNDR-KTM-4410"
                  className="w-full px-3 py-2 atelier-input rounded-xl font-mono text-xs"
                />
              </div>

              {status === "CANCELLED" && (
                <div>
                  <label className="block font-semibold text-rose-400 mb-1.5">Cancellation Reason *</label>
                  <textarea
                    rows={2}
                    required
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    placeholder="e.g. Customer request or damaged batch recall"
                    className="w-full px-3 py-2 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-200"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isUpdating}
                className="w-full py-3 bg-[#d9a760] text-[#110e0a] font-bold rounded-xl hover:bg-[#e7be82] transition-colors disabled:opacity-50"
              >
                {isUpdating ? "Saving Status..." : "Save Order Status"}
              </button>
            </fieldset>
            {message && (
              <div role={message.isError ? "alert" : "status"}
                className={`mt-3 flex items-center gap-2 rounded-xl p-3 border ${message.isError ? "bg-rose-500/12 border-rose-500/30 text-rose-300" : "bg-emerald-500/12 border-emerald-500/30 text-emerald-300"}`}>
                {message.isError ? <AlertCircle size={16} /> : <Check size={16} />}
                <span>{message.text}</span>
              </div>
            )}
          </form>

          <div className="p-3 bg-[#0e0c0a] border border-white/[0.08] rounded-xl text-[11px] text-[#b8afa2] flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-[#d9a760] flex-shrink-0" />
            <span>Every status alteration creates an immutable audit trail entry.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
