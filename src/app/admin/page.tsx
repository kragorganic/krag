import { requireAdminPage } from "@/lib/admin-page";
import React from "react";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";


export default async function AdminOverviewPage() {
  await requireAdminPage();
  const [[totals], lowStockVariants, recentOrders, recentAuditLogs] = await Promise.all([
    getDb().$queryRaw<{
      totalOrders: number; totalCustomers: number; totalProducts: number; totalRevenue: number;
    }[]>`
      SELECT COUNT(*)::int AS "totalOrders",
        COALESCE(SUM(total) FILTER (WHERE "paymentStatus" = 'PAID'), 0) AS "totalRevenue",
        (SELECT COUNT(*)::int FROM "User" WHERE role = 'CUSTOMER') AS "totalCustomers",
        (SELECT COUNT(*)::int FROM "Product" WHERE "isActive") AS "totalProducts"
      FROM "Order"
    `,
    getDb().productVariant.findMany({
      where: { stock: { lte: 20 }, isActive: true },
      select: { id: true, name: true, sku: true, stock: true, product: { select: { name: true } } },
      take: 6,
      orderBy: { stock: "asc" },
    }),
    getDb().order.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      select: {
        id: true, orderNumber: true, guestName: true, guestEmail: true,
        total: true, status: true, paymentStatus: true, paymentMethod: true,
      },
    }),
    getDb().auditLog.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: { id: true, action: true, details: true, createdAt: true, admin: { select: { name: true } } },
    }),
  ]);

  const { totalOrders, totalCustomers, totalProducts, totalRevenue } = totals;

  return (
    <div className="space-y-8">
      {/* Overview Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#d9a760]">
            Live Store Analytics
          </span>
          <h1 className="font-serif text-3xl font-semibold text-[#f5efe6] mt-1">
            Dashboard Overview
          </h1>
          <p className="text-xs text-[#b8afa2] mt-1">
            Real-time database performance and inventory statistics for Krag Organic.
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <Link
            href="/admin/products/new"
            className="px-4 py-2.5 bg-[#d9a760] text-[#110e0a] font-bold rounded-xl hover:bg-[#e7be82] transition-colors"
          >
            + New Supplement
          </Link>
          <Link
            href="/admin/orders"
            className="px-4 py-2.5 bg-white/[0.05] border border-white/[0.12] font-semibold text-[#f5efe6] rounded-xl hover:bg-white/[0.09] transition-colors"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* KPI Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Revenue */}
        <div className="atelier-card p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#7d7468]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Gross Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3">
            <span className="font-serif text-2xl font-bold text-[#e7be82]">
              {formatPrice(totalRevenue)}
            </span>
            <span className="text-[10px] text-[#7d7468] block mt-1">From verified paid orders</span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="atelier-card p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#7d7468]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Orders</span>
            <ShoppingCart className="w-4 h-4 text-sky-400" />
          </div>
          <div className="mt-3">
            <span className="font-serif text-2xl font-bold text-[#f5efe6]">
              {totalOrders}
            </span>
            <span className="text-[10px] text-[#7d7468] block mt-1">All time orders placed</span>
          </div>
        </div>

        {/* Total Customers */}
        <div className="atelier-card p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#7d7468]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Active Customers</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-3">
            <span className="font-serif text-2xl font-bold text-[#f5efe6]">
              {totalCustomers}
            </span>
            <span className="text-[10px] text-[#7d7468] block mt-1">Registered members</span>
          </div>
        </div>

        {/* Active Products */}
        <div className="atelier-card p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#7d7468]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Active Catalog</span>
            <Package className="w-4 h-4 text-[#d9a760]" />
          </div>
          <div className="mt-3">
            <span className="font-serif text-2xl font-bold text-[#f5efe6]">
              {totalProducts}
            </span>
            <span className="text-[10px] text-[#7d7468] block mt-1">Formulations published</span>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="atelier-card p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#7d7468]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Low Stock SKUs</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-3">
            <span className="font-serif text-2xl font-bold text-amber-300">
              {lowStockVariants.length}
            </span>
            <span className="text-[10px] text-[#7d7468] block mt-1">SKUs with &le; 20 units</span>
          </div>
        </div>
      </div>

      {/* Grid: Recent Orders & Low Stock Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Recent Orders */}
        <div className="lg:col-span-8 atelier-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <h2 className="font-serif text-lg font-semibold text-[#f5efe6]">
              Recent Customer Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#d9a760] hover:underline flex items-center space-x-1"
            >
              <span>View all orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-xs text-[#b8afa2] py-8 text-center">No customer orders recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[#7d7468] font-semibold uppercase text-[10px]">
                    <th className="pb-3">Order #</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Total</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Payment</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-white/[0.03]">
                      <td className="py-3 font-semibold text-[#e7be82]">
                        {ord.orderNumber}
                      </td>
                      <td className="py-3">
                        <div className="font-medium text-[#f5efe6]">{ord.guestName || "Customer"}</div>
                        <div className="text-[10px] text-[#7d7468]">{ord.guestEmail}</div>
                      </td>
                      <td className="py-3 font-semibold text-[#f5efe6]">
                        {formatPrice(ord.total)}
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 bg-[#d9a760]/12 text-[#e7be82] border border-[#d9a760]/25 font-bold text-[10px] rounded-full">
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 font-bold text-[10px] rounded-full border ${
                            ord.paymentStatus === "PAID"
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
                              : "bg-amber-500/15 text-amber-300 border-amber-500/25"
                          }`}
                        >
                          {ord.paymentStatus} ({ord.paymentMethod})
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/admin/orders/${ord.id}`}
                          className="px-2.5 py-1 bg-white/[0.06] text-[#f5efe6] border border-white/[0.10] font-semibold text-[11px] rounded hover:bg-[#d9a760] hover:text-[#110e0a] hover:border-[#d9a760] transition-colors"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Low Stock Warnings */}
        <div className="lg:col-span-4 atelier-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <h2 className="font-serif text-lg font-semibold text-[#f5efe6] flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Low Stock Alerts</span>
            </h2>
            <Link
              href="/admin/inventory"
              className="text-xs font-semibold text-[#d9a760] hover:underline"
            >
              Adjust
            </Link>
          </div>

          {lowStockVariants.length === 0 ? (
            <p className="text-xs text-emerald-400 py-6 text-center">
              All inventory levels are adequately stocked (&gt; 20 units).
            </p>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {lowStockVariants.map((v) => (
                <div key={v.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-[#f5efe6] truncate max-w-[180px]">
                      {v.product.name}
                    </p>
                    <p className="text-[11px] text-[#b8afa2]">
                      {v.name} ({v.sku})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-amber-300 bg-amber-500/12 px-2 py-0.5 rounded border border-amber-500/25">
                      {v.stock} units
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Security & Audit Trail Highlight */}
      <div className="atelier-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <h2 className="font-serif text-lg font-semibold text-[#f5efe6] flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-[#d9a760]" />
            <span>Recent Administrative Operations Log</span>
          </h2>
          <Link
            href="/admin/audit-logs"
            className="text-xs font-semibold text-[#d9a760] hover:underline"
          >
            Full Audit Trail &rarr;
          </Link>
        </div>

        <div className="divide-y divide-white/[0.06] text-xs">
          {recentAuditLogs.map((log) => (
            <div key={log.id} className="py-2.5 flex items-center justify-between">
              <div>
                <span className="font-bold text-[#e7be82]">{log.action}</span>
                <span className="text-[#7d7468] ml-2">by {log.admin?.name || "System"}</span>
                {log.details && (
                  <span className="text-[#b8afa2] ml-2 font-mono text-[11px]">
                    {log.details.slice(0, 80)}
                  </span>
                )}
              </div>
              <span className="text-[#7d7468]">{formatDate(log.createdAt)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
