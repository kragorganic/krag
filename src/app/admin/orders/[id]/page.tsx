import { requireAdminPage } from "@/lib/admin-page";
import React from "react";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { detailRelations } from "@/lib/order-detail";
import { OrderDetailManager } from "./OrderDetailManager";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage(props: OrderDetailPageProps) {
  await requireAdminPage();
  const { id } = await props.params;

  const order = await getDb().order.findUnique({
    where: { id },
    include: detailRelations,
  });

  if (!order) {
    notFound();
  }

  return <OrderDetailManager key={order.id} order={order} />;
}
