"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatPrice, formatDate } from "@/lib/utils";
import { Search } from "lucide-react";

interface OrderRow {
  id: string;
  orderNumber: string;
  guestName?: string | null;
  guestEmail?: string | null;
  shippingCity: string;
  total: number;
  status: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  paymentMethod: string;
  createdAt: string | Date;
}

export function OrdersTable({ initialOrders }: { initialOrders: OrderRow[] }) {
  const orders = initialOrders;
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      !search ||
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      (o.guestName && o.guestName.toLowerCase().includes(search.toLowerCase())) ||
      (o.guestEmail && o.guestEmail.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === "ALL" || o.status === statusFilter;
    const matchesPayment = paymentFilter === "ALL" || o.paymentStatus === paymentFilter;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  return (
    <div className="space-y-4">
      {/* Search and Filters Toolbar */}
      <div className="atelier-card p-4 rounded-2xl flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full md:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7d7468]" />
          <input
            type="text"
            placeholder="Search order #, customer, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-3 py-2 text-xs atelier-input rounded-xl"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto text-xs">
          <div className="flex items-center space-x-1.5">
            <span className="text-[#b8afa2]">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 atelier-input rounded-xl text-xs"
            >
              <option value="ALL">All Order Statuses</option>
              <option value="PENDING">PENDING</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5">
            <span className="text-[#b8afa2]">Payment:</span>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-2.5 py-1.5 atelier-input rounded-xl text-xs"
            >
              <option value="ALL">All Payments</option>
              <option value="PAID">PAID</option>
              <option value="PENDING">PENDING</option>
              <option value="FAILED">FAILED</option>
              <option value="REFUNDED">REFUNDED</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="atelier-card rounded-2xl overflow-hidden">
        {filteredOrders.length === 0 ? (
          <p className="text-xs text-[#b8afa2] py-12 text-center">
            No orders match the current filter selection.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#0e0c0a] border-b border-white/[0.08] text-[#7d7468] font-semibold uppercase text-[10px]">
                  <th className="py-3.5 px-4">Order Reference</th>
                  <th className="py-3.5 px-4">Customer Details</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Total Amount</th>
                  <th className="py-3.5 px-4">Order Status</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4">Fulfillment</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-white/[0.03]">
                    <td className="py-3 px-4 font-semibold text-[#e7be82]">
                      {ord.orderNumber}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-[#f5efe6]">{ord.guestName || "Customer"}</div>
                      <div className="text-[10px] text-[#7d7468]">{ord.guestEmail}</div>
                      <div className="text-[10px] text-[#b8afa2]">{ord.shippingCity}</div>
                    </td>

                    <td className="py-3 px-4 text-[#b8afa2]">
                      {formatDate(ord.createdAt)}
                    </td>

                    <td className="py-3 px-4 font-serif font-bold text-[#f5efe6]">
                      {formatPrice(ord.total)}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 font-bold rounded-full text-[10px] border ${
                          ord.status === "DELIVERED"
                            ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
                            : ord.status === "CANCELLED"
                            ? "bg-rose-500/15 text-rose-300 border-rose-500/25"
                            : "bg-sky-500/15 text-sky-300 border-sky-500/25"
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 font-bold rounded-full text-[10px] border ${
                          ord.paymentStatus === "PAID"
                            ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
                            : ord.paymentStatus === "FAILED"
                            ? "bg-rose-500/15 text-rose-300 border-rose-500/25"
                            : "bg-amber-500/15 text-amber-300 border-amber-500/25"
                        }`}
                      >
                        {ord.paymentStatus} ({ord.paymentMethod})
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <span className="text-[11px] font-semibold text-[#b8afa2]">
                        {ord.fulfillmentStatus}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/orders/${ord.id}`}
                        className="px-3 py-1 bg-white/[0.06] border border-white/[0.10] text-[#f5efe6] font-semibold rounded-lg hover:bg-[#d9a760] hover:text-[#110e0a] hover:border-[#d9a760] transition-colors"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
