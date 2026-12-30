"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import { Tag, Plus, Trash2, Check, AlertCircle } from "lucide-react";

interface DiscountRow {
  id: string;
  code: string;
  description?: string | null;
  discountType: string;
  value: number;
  minimumOrderAmount: number;
  maxUses?: number | null;
  usedCount: number;
  isActive: boolean;
  _count?: { redemptions: number };
}

export function PromotionsManager({ initialDiscounts }: { initialDiscounts: DiscountRow[] }) {
  const router = useRouter();
  const [discounts, setDiscounts] = useState<DiscountRow[]>(initialDiscounts);

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED_AMOUNT">("PERCENTAGE");
  const [value, setValue] = useState<number>(10);
  const [minimumOrderAmount, setMinimumOrderAmount] = useState<number>(2000);
  const [maxUses, setMaxUses] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const handleCreateDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          description,
          discountType,
          value: Number(value),
          minimumOrderAmount: Number(minimumOrderAmount),
          maxUses: maxUses ? Number(maxUses) : null,
          isActive: true,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setDiscounts([data.discount, ...discounts]);
        setShowAddForm(false);
        setCode("");
        setDescription("");
        setMessage({ text: `Coupon '${data.discount.code}' created successfully!`, isError: false });
        router.refresh();
      } else {
        setMessage({ text: data.message || "Failed to create discount.", isError: true });
      }
    } catch {
      setMessage({ text: "Error creating coupon.", isError: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, discountCode: string) => {
    if (!confirm(`Are you sure you want to delete coupon '${discountCode}'?`)) return;

    try {
      const res = await fetch("/api/admin/promotions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (res.ok) {
        setDiscounts(discounts.filter((d) => d.id !== id));
        setMessage({ text: `Coupon '${discountCode}' deleted.`, isError: false });
      }
    } catch {
      setMessage({ text: "Error deleting coupon.", isError: true });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center atelier-card p-4 rounded-2xl">
        <div className="flex items-center space-x-2 text-xs text-[#b8afa2]">
          <Tag className="w-4 h-4 text-[#d9a760]" />
          <span>Active Coupons &amp; Automated Rules</span>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center space-x-1.5 px-4 py-2 bg-[#d9a760] text-[#110e0a] text-xs font-bold rounded-xl hover:bg-[#e7be82] transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create Coupon Code</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center space-x-2 border ${
            message.isError
              ? "bg-rose-500/12 border-rose-500/30 text-rose-300"
              : "bg-emerald-500/12 border-emerald-500/30 text-emerald-300"
          }`}
        >
          {message.isError ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Creation Modal / Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateDiscount}
          className="atelier-card rounded-2xl p-6 space-y-4 text-xs"
        >
          <h2 className="font-serif text-base font-semibold text-[#f5efe6] border-b border-white/[0.08] pb-2">
            New Promotional Discount Code
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Coupon Code *</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. MONSOON20"
                className="w-full px-3 py-2 atelier-input rounded-xl font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Discount Type *</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as typeof discountType)}
                className="w-full px-3 py-2 atelier-input rounded-xl"
              >
                <option value="PERCENTAGE">Percentage (%) Off</option>
                <option value="FIXED_AMOUNT">Fixed Rupee (Rs.) Amount Off</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">
                Value ({discountType === "PERCENTAGE" ? "%" : "Rs."}) *
              </label>
              <input
                type="number"
                required
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
                placeholder="10"
                className="w-full px-3 py-2 atelier-input rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Minimum Order Amount (Rs.)</label>
              <input
                type="number"
                value={minimumOrderAmount}
                onChange={(e) => setMinimumOrderAmount(Number(e.target.value))}
                placeholder="2000"
                className="w-full px-3 py-2 atelier-input rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Max Total Uses (Optional)</label>
              <input
                type="number"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder="e.g. 500"
                className="w-full px-3 py-2 atelier-input rounded-xl"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block font-semibold text-[#f5efe6] mb-1.5">Description / Campaign Purpose</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. 10% discount for community crossfitters"
                className="w-full px-3 py-2 atelier-input rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-white/[0.05] border border-white/[0.10] text-[#b8afa2] font-semibold rounded-xl hover:bg-white/[0.09]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-[#d9a760] text-[#110e0a] font-bold rounded-xl hover:bg-[#e7be82] disabled:opacity-50"
            >
              {isSubmitting ? "Creating..." : "Save Coupon"}
            </button>
          </div>
        </form>
      )}

      {/* Existing Coupons Table */}
      <div className="atelier-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#0e0c0a] border-b border-white/[0.08] text-[#7d7468] font-semibold uppercase text-[10px]">
                <th className="py-3.5 px-4">Coupon Code</th>
                <th className="py-3.5 px-4">Discount Value</th>
                <th className="py-3.5 px-4">Min. Spend</th>
                <th className="py-3.5 px-4">Usage Counter</th>
                <th className="py-3.5 px-4">Campaign Info</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {discounts.map((d) => (
                <tr key={d.id} className="hover:bg-white/[0.03]">
                  <td className="py-3 px-4 font-mono font-bold text-[#e7be82] text-sm">
                    {d.code}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#f5efe6]">
                    {d.discountType === "PERCENTAGE" ? `${d.value}% Off` : `Rs. ${d.value} Flat Off`}
                  </td>
                  <td className="py-3 px-4 text-[#b8afa2]">
                    {formatPrice(d.minimumOrderAmount)}
                  </td>
                  <td className="py-3 px-4 text-[#f5efe6]">
                    <strong>{d.usedCount}</strong> {d.maxUses ? `/ ${d.maxUses} uses` : "uses (unlimited)"}
                  </td>
                  <td className="py-3 px-4 text-[#b8afa2]">
                    {d.description || "—"}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 font-bold text-[10px] rounded-full border ${
                        d.isActive
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
                          : "bg-white/[0.06] text-[#7d7468] border-white/[0.10]"
                      }`}
                    >
                      {d.isActive ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(d.id, d.code)}
                      className="p-1.5 text-rose-400 hover:bg-rose-500/12 rounded-lg transition-colors"
                      title="Delete coupon"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
