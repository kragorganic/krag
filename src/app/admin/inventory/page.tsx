import { requireAdminPage } from "@/lib/admin-page";
import React from "react";
import { getDb } from "@/lib/db";
import { InventoryManager } from "./InventoryManager";


export default async function AdminInventoryPage() {
  await requireAdminPage();
  const variants = await getDb().productVariant.findMany({
    where: { isActive: true },
    orderBy: { stock: "asc" },
    include: {
      product: { select: { id: true, name: true, slug: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
          Warehouse Operations
        </span>
        <h1 className="font-serif text-3xl font-semibold text-[#f5efe6] mt-1">
          Inventory Control &amp; Stock Adjustments
        </h1>
        <p className="text-xs text-[#b8afa2] mt-1">
          Monitor formulation stock levels, log restock movements, and resolve low inventory warnings.
        </p>
      </div>

      <InventoryManager initialVariants={variants} />
    </div>
  );
}
