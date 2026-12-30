"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import { Edit, Eye, Trash2, AlertCircle, Check } from "lucide-react";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  isActive: boolean;
  category: { name: string };
  variants: { stock: number; flavor?: string | null; weight?: string | null }[];
  images: { url: string }[];
}

export function AdminProductsTable({ initialProducts }: { initialProducts: ProductRow[] }) {
  const router = useRouter();
  const [products, setProducts] = useState<ProductRow[]>(initialProducts);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  const handleRemoveProduct = async (product: ProductRow) => {
    setDeletingId(product.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProducts((prev) => prev.filter((item) => item.id !== product.id));
        setConfirmDeleteId(null);
        setFeedback({ text: `"${product.name}" has been removed.`, isError: false });
        router.refresh();
      } else {
        setFeedback({ text: data.message || "Failed to remove product.", isError: true });
      }
    } catch {
      setFeedback({ text: "Network error while removing product.", isError: true });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center space-x-2 border ${
            feedback.isError
              ? "bg-rose-500/12 border-rose-500/30 text-rose-300"
              : "bg-emerald-500/12 border-emerald-500/30 text-emerald-300"
          }`}
        >
          {feedback.isError ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="atelier-card rounded-2xl overflow-hidden">
        {products.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-semibold text-[#f5efe6]">No products in catalog</p>
            <p className="text-xs text-[#b8afa2]">
              Click &ldquo;Add New Product&rdquo; to publish a new product formulation.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#0e0c0a] border-b border-white/[0.08] text-[#7d7468] font-semibold uppercase text-[10px]">
                  <th className="py-3.5 px-4">Product Formulation</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Base Price</th>
                  <th className="py-3.5 px-4">Variants / SKUs</th>
                  <th className="py-3.5 px-4">Total Stock</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {products.map((p) => {
                  const totalStock = p.variants.reduce((sum, v) => sum + v.stock, 0);
                  const primaryImg = p.images[0]?.url || "/images/Prokam.jpeg";
                  const isConfirming = confirmDeleteId === p.id;
                  const isDeleting = deletingId === p.id;

                  return (
                    <tr key={p.id} className="hover:bg-white/[0.03]">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="relative w-12 h-12 rounded-lg bg-[#181512] border border-white/[0.08] overflow-hidden flex-shrink-0">
                            <Image
                              src={primaryImg}
                              alt={p.name}
                              fill
                              unoptimized={primaryImg.startsWith("data:")}
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-sm text-[#f5efe6]">{p.name}</p>
                            <p className="text-[11px] text-[#7d7468]">{p.slug}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-medium text-[#b8afa2]">
                        {p.category.name}
                      </td>

                      <td className="py-3 px-4 font-serif font-bold text-[#e7be82]">
                        {formatPrice(p.basePrice)}
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-semibold text-[#f5efe6]">{p.variants.length}</span>{" "}
                        <span className="text-[#7d7468]">
                          ({p.variants.map((v) => v.flavor || v.weight).filter(Boolean).slice(0, 2).join(", ") || "Standard"})
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`font-bold px-2 py-0.5 rounded text-[11px] border ${
                            totalStock === 0
                              ? "bg-rose-500/15 text-rose-300 border-rose-500/25"
                              : totalStock <= 15
                              ? "bg-amber-500/15 text-amber-300 border-amber-500/25"
                              : "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
                          }`}
                        >
                          {totalStock} in stock
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        {p.isActive ? (
                          <span className="inline-flex items-center space-x-1.5 text-emerald-400 font-semibold text-[11px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1.5 text-[#7d7468] font-semibold text-[11px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#7d7468]" />
                            <span>Archived</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        {isConfirming ? (
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => void handleRemoveProduct(p)}
                              className="px-2.5 py-1 bg-rose-600 text-white font-bold text-[11px] rounded-lg hover:bg-rose-500 transition-colors disabled:opacity-50"
                            >
                              {isDeleting ? "Removing..." : "Confirm Remove"}
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 bg-white/[0.06] border border-white/[0.12] text-[#b8afa2] font-semibold text-[11px] rounded-lg hover:text-[#f5efe6]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end space-x-2">
                            <Link
                              href={`/products/${p.slug}`}
                              target="_blank"
                              className="p-1.5 text-[#b8afa2] hover:text-[#e7be82] hover:bg-white/[0.06] rounded-lg transition-colors"
                              title="View on storefront"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link
                              href={`/admin/products/${p.id}/edit`}
                              className="px-3 py-1 bg-white/[0.06] border border-white/[0.10] text-[#f5efe6] font-semibold text-xs rounded-lg hover:bg-[#d9a760] hover:text-[#110e0a] hover:border-[#d9a760] transition-colors flex items-center space-x-1"
                            >
                              <Edit className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(p.id)}
                              className="px-2.5 py-1 bg-rose-500/12 border border-rose-500/25 text-rose-300 font-semibold text-xs rounded-lg hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-colors flex items-center space-x-1"
                              title="Remove product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        )}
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
