import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";
import { Package, Truck, ShoppingBag, ArrowRight } from "lucide-react";


export default async function CustomerOrdersPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/account/orders");
  }

  const orders = await getDb().order.findMany({
    where: {
      OR: [
        { userId: user.id },
        { userId: null, guestEmail: user.email.toLowerCase() },
      ],
    },
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      payments: true,
      shipments: true,
    },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Account Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/[0.08] mb-8 gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
            Customer Account
          </span>
          <h1 className="font-serif text-3xl font-semibold text-[#f5efe6] mt-1">
            My Order History
          </h1>
          <p className="text-xs text-[#b8afa2] mt-1">
            Welcome, <strong className="text-[#f5efe6]">{user.name}</strong> ({user.email})
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <Link
            href="/account/profile"
            className="px-4 py-2.5 bg-white/[0.05] border border-white/[0.12] rounded-xl font-semibold text-[#f5efe6] hover:bg-white/[0.09] transition-colors"
          >
            Manage Addresses
          </Link>
          <Link
            href="/products"
            className="px-4 py-2.5 bg-[#d9a760] text-[#110e0a] rounded-xl font-bold hover:bg-[#e7be82] transition-colors"
          >
            Shop Supplements
          </Link>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="atelier-card rounded-3xl p-12 text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#1b1815] border border-white/[0.08] text-[#d9a760] flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8 stroke-1" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-[#f5efe6] mb-2">
            No Orders Yet
          </h2>
          <p className="text-xs text-[#b8afa2] mb-6">
            You haven&apos;t placed any orders with this account yet. Start exploring our clean nutritional supplements.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center space-x-2 px-6 py-2.5 bg-[#d9a760] text-[#110e0a] text-xs font-bold rounded-xl hover:bg-[#e7be82]"
          >
            <span>Explore Products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const shipment = order.shipments[0];

            return (
              <div
                key={order.id}
                className="atelier-card rounded-2xl overflow-hidden"
              >
                {/* Header row */}
                <div className="p-5 bg-[#0e0c0a] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div className="flex flex-wrap items-center gap-6">
                    <div>
                      <span className="text-[#7d7468] block text-[10px] uppercase font-semibold">
                        Order Number
                      </span>
                      <span className="font-serif font-bold text-[#e7be82] text-sm">
                        {order.orderNumber}
                      </span>
                    </div>

                    <div>
                      <span className="text-[#7d7468] block text-[10px] uppercase font-semibold">
                        Date Placed
                      </span>
                      <span className="font-medium text-[#f5efe6]">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>

                    <div>
                      <span className="text-[#7d7468] block text-[10px] uppercase font-semibold">
                        Total Amount
                      </span>
                      <span className="font-bold text-[#f5efe6]">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-full border ${
                        order.status === "DELIVERED"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
                          : order.status === "CANCELLED"
                          ? "bg-rose-500/15 text-rose-300 border-rose-500/25"
                          : "bg-sky-500/15 text-sky-300 border-sky-500/25"
                      }`}
                    >
                      {order.status}
                    </span>

                    <span
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-full border ${
                        order.paymentStatus === "PAID"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
                          : order.paymentStatus === "FAILED"
                          ? "bg-rose-500/15 text-rose-300 border-rose-500/25"
                          : "bg-amber-500/15 text-amber-300 border-amber-500/25"
                      }`}
                    >
                      {order.paymentStatus} ({order.paymentMethod})
                    </span>
                  </div>
                </div>

                {/* Items and shipping body */}
                <div className="p-5 sm:p-6 divide-y divide-white/[0.08]">
                  <div className="pb-4 space-y-3">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-[#f5efe6] flex items-center space-x-1.5">
                      <Package className="w-3.5 h-3.5 text-[#d9a760]" />
                      <span>Items in this Order ({order.items.length})</span>
                    </h3>

                    <div className="space-y-2 text-xs">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between items-center py-1">
                          <div>
                            <span className="font-semibold text-[#f5efe6]">{item.productName}</span>
                            <span className="text-[#b8afa2] ml-2">({item.variantName})</span>
                            <span className="text-[#7d7468] ml-2">&times; {item.quantity}</span>
                          </div>
                          <span className="font-semibold text-[#e7be82]">
                            {formatPrice(item.subtotal)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Delivery & Tracking */}
                  <div className="pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs gap-3">
                    <div className="flex items-start space-x-2 text-[#b8afa2]">
                      <Truck className="w-4 h-4 text-[#d9a760] flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-[#f5efe6]">Delivery To: </span>
                        <span>
                          {order.shippingFullName}, {order.shippingCity}, {order.shippingState}
                        </span>
                      </div>
                    </div>

                    {shipment ? (
                      <div className="bg-[#d9a760]/12 border border-[#d9a760]/25 px-3 py-1.5 rounded-lg text-[11px] font-medium text-[#e7be82]">
                        Carrier: {shipment.carrier || "Sundar Express"} | Tracking:{" "}
                        <strong className="font-bold">{shipment.trackingNumber || "Pending"}</strong>
                      </div>
                    ) : (
                      <span className="text-[11px] text-[#7d7468]">
                        Fulfillment: {order.fulfillmentStatus}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
