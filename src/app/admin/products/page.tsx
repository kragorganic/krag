import { requireAdminPage } from "@/lib/admin-page";
import React from "react";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { Plus } from "lucide-react";
import { AdminProductsTable } from "./AdminProductsTable";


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

      <AdminProductsTable initialProducts={products} />
    </div>
  );
}
