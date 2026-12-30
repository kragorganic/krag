"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, AlertCircle } from "lucide-react";

interface VariantRow {
  id: string;
  name: string;
  flavor?: string | null;
  sku: string;
  stock: number;
  product: {
    id: string;
    name: string;
    slug: string;
  };
}

export function InventoryManager({ initialVariants }: { initialVariants: VariantRow[] }) {
  const router = useRouter();

  const [variants, setVariants] = useState<VariantRow[]>(initialVariants);
  const [filterLowOnly, setFilterLowOnly] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<VariantRow | null>(null);

  // Modal State
  const [changeQuantity, setChangeQuantity] = useState<number>(20);
  const [reason, setReason] = useState<"RESTOCK" | "DAMAGE" | "ADJUSTMENT" | "RETURN">("RESTOCK");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const displayedVariants = filterLowOnly
    ? variants.filter((v) => v.stock <= 20)
    : variants;

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariant) return;

    setIsSubmitting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/inventory/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId: selectedVariant.id,
          changeQuantity: Number(changeQuantity),
          reason,
          notes,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setVariants((prev) =>
          prev.map((v) =>
            v.id === selectedVariant.id ? { ...v, stock: data.newStock } : v
          )
        );
        setMessage({ text: `Stock updated to ${data.newStock} units.`, isError: false });
        setSelectedVariant(null);
        setNotes("");
        router.refresh();
      } else {
        setMessage({ text: data.message || "Failed to update stock.", isError: true });
      }
    } catch {
      setMessage({ text: "Error adjusting stock.", isError: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters and Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 atelier-card p-4 rounded-2xl">
        <div className="flex items-center space-x-3 text-xs">
          <label className="flex items-center space-x-2 cursor-pointer font-semibold text-[#f5efe6]">
            <input
              type="checkbox"
              checked={filterLowOnly}
              onChange={(e) => setFilterLowOnly(e.target.checked)}
              className="accent-[#d9a760] rounded"
            />
            <span>Show Low Stock Only (&le; 20 units)</span>
          </label>
        </div>

        <span className="text-xs text-[#b8afa2]">
          Showing <strong className="text-[#f5efe6]">{displayedVariants.length}</strong> active inventory SKUs
        </span>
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

      {/* SKUs Table */}
      <div className="atelier-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#0e0c0a] border-b border-white/[0.08] text-[#7d7468] font-semibold uppercase text-[10px]">
                <th className="py-3.5 px-4">Supplement Formulation</th>
                <th className="py-3.5 px-4">Variant &amp; Flavor</th>
                <th className="py-3.5 px-4">SKU Reference</th>
                <th className="py-3.5 px-4">Stock on Hand</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Stock Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {displayedVariants.map((v) => (
                <tr key={v.id} className="hover:bg-white/[0.03]">
                  <td className="py-3 px-4 font-semibold text-[#f5efe6]">
                    {v.product.name}
                  </td>
                  <td className="py-3 px-4 text-[#b8afa2]">
                    {v.name}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-[#7d7468]">
                    {v.sku}
                  </td>
                  <td className="py-3 px-4 font-bold text-sm text-[#e7be82]">
                    {v.stock}
                  </td>
                  <td className="py-3 px-4">
                    {v.stock === 0 ? (
                      <span className="px-2 py-0.5 bg-rose-500/15 text-rose-300 border border-rose-500/25 font-bold rounded text-[10px]">
                        Out of Stock
                      </span>
                    ) : v.stock <= 15 ? (
                      <span className="px-2 py-0.5 bg-amber-500/15 text-amber-300 border border-amber-500/25 font-bold rounded text-[10px]">
                        Low Stock Alert
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 font-medium rounded text-[10px]">
                        Optimal
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVariant(v);
                        setChangeQuantity(20);
                        setReason("RESTOCK");
                      }}
                      className="px-3 py-1.5 bg-[#d9a760] text-[#110e0a] font-bold rounded-lg hover:bg-[#e7be82] transition-colors"
                    >
                      Adjust Stock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {selectedVariant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="atelier-card rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 text-xs">
            <div className="border-b border-white/[0.08] pb-3">
              <h3 className="font-serif text-lg font-semibold text-[#f5efe6]">
                Adjust Inventory Level
              </h3>
              <p className="text-xs text-[#b8afa2] mt-0.5">
                {selectedVariant.product.name} &bull; <strong className="text-[#f5efe6]">{selectedVariant.name}</strong> ({selectedVariant.sku})
              </p>
              <p className="text-xs text-[#e7be82] font-semibold mt-1">
                Current Stock: {selectedVariant.stock} units
              </p>
            </div>

            <form onSubmit={handleAdjustStock} className="space-y-4">
              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">
                  Quantity Change (+ for additions, - for deductions)
                </label>
                <input
                  type="number"
                  required
                  value={changeQuantity}
                  onChange={(e) => setChangeQuantity(Number(e.target.value))}
                  placeholder="e.g. +25 or -5"
                  className="w-full px-3 py-2 atelier-input rounded-xl text-sm font-semibold"
                />
                <span className="text-[10px] text-[#7d7468] mt-1 block">
                  Resulting Stock Level: <strong className="text-[#e7be82]">{Math.max(0, selectedVariant.stock + Number(changeQuantity))}</strong> units
                </span>
              </div>

              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Reason for Adjustment</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value as typeof reason)}
                  className="w-full px-3 py-2 atelier-input rounded-xl"
                >
                  <option value="RESTOCK">Restock (Received Batch from Laboratory)</option>
                  <option value="DAMAGE">Damaged / Expired Container Write-off</option>
                  <option value="ADJUSTMENT">Manual Inventory Audit Count Correction</option>
                  <option value="RETURN">Customer Return / Exchange</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#f5efe6] mb-1.5">Notes / Invoice Reference</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Batch #491 arrival from organic warehouse"
                  className="w-full px-3 py-2 atelier-input rounded-xl"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedVariant(null)}
                  className="px-4 py-2 bg-white/[0.05] border border-white/[0.10] font-semibold rounded-xl hover:bg-white/[0.09] text-[#b8afa2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-[#d9a760] text-[#110e0a] font-bold rounded-xl hover:bg-[#e7be82] disabled:opacity-50"
                >
                  {isSubmitting ? "Updating..." : "Confirm Adjustment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
