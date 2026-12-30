import { requireAdminPage } from "@/lib/admin-page";
import React from "react";
import { getDb } from "@/lib/db";
import { CustomerList } from "./CustomerList";


export default async function AdminCustomersPage() {
  await requireAdminPage();
  const customers = await getDb().user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      orders: {
        select: { id: true, total: true, paymentStatus: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
          User Directory
        </span>
        <h1 className="font-serif text-3xl font-semibold text-[#f5efe6] mt-1">
          Registered Customer Accounts ({customers.length})
        </h1>
        <p className="text-xs text-[#b8afa2] mt-1">
          View member profiles, contact numbers, order frequency, and lifetime spend history.
        </p>
      </div>

      <CustomerList initialCustomers={customers} />
    </div>
  );
}
