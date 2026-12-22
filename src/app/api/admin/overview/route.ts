import { apiError } from "@/lib/api-error";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    await requireAdmin();

    const [
      totalOrders,
      totalCustomers,
      totalProducts,
      orders,
      lowStockVariants,
      recentOrders,
      recentAuditLogs,
    ] = await Promise.all([
      getDb().order.count(),
      getDb().user.count({ where: { role: "CUSTOMER" } }),
      getDb().product.count({ where: { isActive: true } }),
      getDb().order.findMany({
        where: { paymentStatus: { in: ["PAID", "SUCCESS"] } },
        select: { total: true },
      }),
      getDb().productVariant.findMany({
        where: { stock: { lte: 10 }, isActive: true },
        include: { product: { select: { name: true, slug: true } } },
        take: 10,
      }),
      getDb().order.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { items: true, payments: true },
      }),
      getDb().auditLog.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { admin: { select: { name: true, email: true } } },
      }),
    ]);

    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

    return NextResponse.json({
      success: true,
      stats: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalProducts,
        lowStockCount: lowStockVariants.length,
      },
      lowStockVariants,
      recentOrders,
      recentAuditLogs,
    });
  } catch (err: unknown) {
    return apiError(err, "Unauthorized or failed to load overview");
  }
}
