import { requireAdminPage } from "@/lib/admin-page";
import React from "react";
import { getDb } from "@/lib/db";
import { OrdersTable } from "./OrdersTable";


export default async function AdminOrdersPage() {
  await requireAdminPage();
  const orders = await getDb().order.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, orderNumber: true, guestName: true, guestEmail: true, shippingCity: true,
      total: true, status: true, paymentStatus: true, fulfillmentStatus: true,
      paymentMethod: true, createdAt: true,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
          Sales Operations
        </span>
        <h1 className="font-serif text-3xl font-semibold text-[#f5efe6] mt-1">
          Customer Orders &amp; Fulfillment ({orders.length})
        </h1>
        <p className="text-xs text-[#b8afa2] mt-1">
          Search orders, update fulfillment statuses, track couriers, and manage customer requests.
        </p>
      </div>

      <OrdersTable initialOrders={orders} />
    </div>
  );
}
