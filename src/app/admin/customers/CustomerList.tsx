"use client";

import React, { useState } from "react";
import { formatPrice, formatDate } from "@/lib/utils";
import { Search } from "lucide-react";

interface CustomerItem {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  createdAt: string | Date;
  orders: { id: string; total: number; paymentStatus: string }[];
}

export function CustomerList({ initialCustomers }: { initialCustomers: CustomerItem[] }) {
  const [customers] = useState<CustomerItem[]>(initialCustomers);
  const [query, setQuery] = useState("");

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.email.toLowerCase().includes(query.toLowerCase()) ||
      (c.phone && c.phone.includes(query))
  );

  return (
    <div className="space-y-4">
      {/* Search Toolbar */}
      <div className="atelier-card p-4 rounded-2xl flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7d7468]" />
          <input
            type="text"
            placeholder="Search member name, email, phone..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2 text-xs atelier-input rounded-xl"
          />
        </div>
        <span className="text-xs text-[#b8afa2]">
          <strong className="text-[#f5efe6]">{filtered.length}</strong> registered members
        </span>
      </div>

      {/* Customer Table */}
      <div className="atelier-card rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <p className="text-xs text-[#b8afa2] py-12 text-center">
            No customers match your query.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#0e0c0a] border-b border-white/[0.08] text-[#7d7468] font-semibold uppercase text-[10px]">
                  <th className="py-3.5 px-4">Customer Name</th>
                  <th className="py-3.5 px-4">Email Address</th>
                  <th className="py-3.5 px-4">Contact Phone</th>
                  <th className="py-3.5 px-4">Member Since</th>
                  <th className="py-3.5 px-4">Total Orders</th>
                  <th className="py-3.5 px-4 text-right">Lifetime Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map((c) => {
                  const paidSpend = c.orders
                    .filter((o) => o.paymentStatus === "PAID")
                    .reduce((sum, o) => sum + o.total, 0);

                  return (
                    <tr key={c.id} className="hover:bg-white/[0.03]">
                      <td className="py-3 px-4 font-semibold text-[#f5efe6] flex items-center space-x-2.5">
                        <div className="w-7 h-7 rounded-full bg-[#d9a760]/15 border border-[#d9a760]/30 text-[#e7be82] flex items-center justify-center font-bold text-[11px]">
                          {c.name.charAt(0)}
                        </div>
                        <span>{c.name}</span>
                      </td>

                      <td className="py-3 px-4 text-[#b8afa2]">{c.email}</td>

                      <td className="py-3 px-4 text-[#b8afa2]">{c.phone || "—"}</td>

                      <td className="py-3 px-4 text-[#7d7468]">{formatDate(c.createdAt)}</td>

                      <td className="py-3 px-4 font-semibold text-[#f5efe6]">
                        {c.orders.length} orders
                      </td>

                      <td className="py-3 px-4 text-right font-serif font-bold text-[#e7be82]">
                        {formatPrice(paidSpend)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
