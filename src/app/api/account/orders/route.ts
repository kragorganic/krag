import { apiError } from "@/lib/api-error";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const user = await requireAuth();

    const orders = await getDb().order.findMany({
      where: {
        OR: [
          { userId: user.id },
          { userId: null, guestEmail: user.email.toLowerCase() },
        ],
      },
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        payments: { select: { paymentMethod: true, amount: true, status: true } },
        shipments: true,
      },
    });

    return NextResponse.json({ success: true, orders });
  } catch (err: unknown) {
    return apiError(err, "Unauthorized");
  }
}
