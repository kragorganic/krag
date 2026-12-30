import { requireAdminPage } from "@/lib/admin-page";
import React from "react";
import { getDb } from "@/lib/db";
import { PromotionsManager } from "./PromotionsManager";


export default async function AdminPromotionsPage() {
  await requireAdminPage();
  const discounts = await getDb().discount.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { redemptions: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
          Marketing &amp; Growth
        </span>
        <h1 className="font-serif text-3xl font-semibold text-[#f5efe6] mt-1">
          Promotions &amp; Coupon Codes
        </h1>
        <p className="text-xs text-[#b8afa2] mt-1">
          Create percentage discounts, rupee cash-off vouchers, minimum order thresholds, and usage caps.
        </p>
      </div>

      <PromotionsManager initialDiscounts={discounts} />
    </div>
  );
}
