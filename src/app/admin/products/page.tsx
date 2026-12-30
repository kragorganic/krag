import { requireAdminPage } from "@/lib/admin-page";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getDb } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { Plus, Edit, Eye } from "lucide-react";


export default async function AdminProductsPage() {
  await requireAdminPage();
  const products = await getDb().product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      variants: true,
      images: { orderBy: { displayOrder: "asc" } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
            Catalog Inventory
          </span>
          <h1 className="font-serif text-3xl font-semibold text-[#f5efe6] mt-1">
            Product Formulations ({products.length})
          </h1>
          <p className="text-xs text-[#b8afa2] mt-1">
            Manage supplements, pricing, ingredients, flavor variants, and inventory.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-[#d9a760] text-[#110e0a] font-bold text-xs rounded-xl hover:bg-[#e7be82] transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      <div className="atelier-card rounded-2xl overflow-hidden">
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
                const primaryImg = p.images[0]?.url || "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=400&q=80";

                return (
                  <tr key={p.id} className="hover:bg-white/[0.03]">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="relative w-12 h-12 rounded-lg bg-[#181512] border border-white/[0.08] overflow-hidden flex-shrink-0">
                          <Image
                            src={primaryImg}
                            alt={p.name}
                            fill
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
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
