import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireAdmin } from "@/lib/auth-helpers";
import { orderToClient } from "@/lib/serialize";
import { backfillMissingOrderNumbers } from "@/lib/order-number";

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin.error) {
      await backfillMissingOrderNumbers().catch((e) =>
        console.error("[GET /api/orders] orderNumber backfill", e),
      );
      const orders = await prisma.order.findMany({
        include: { items: true },
        orderBy: { createdAt: "desc" },
        take: 200,
      });
      return NextResponse.json({ orders: orders.map(orderToClient) });
    }

    const userAuth = await requireAuth();
    if (userAuth.error) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const uid = userAuth.session!.user.id;
    const sessionEmail = userAuth.session!.user.email?.toLowerCase();

    const orders = await prisma.order.findMany({
      where: {
        OR: [{ userId: uid }, ...(sessionEmail ? [{ email: sessionEmail }] : [])],
      },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders: orders.map(orderToClient) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    console.error("[GET /api/orders]", msg);
    const hint =
      msg.includes("shippedEmailSentAt") || msg.includes("orderNumber") || msg.includes("Unknown column")
        ? "Database is missing new columns. Run: npx prisma db push (against production DATABASE_URL) or add shippedEmailSentAt on Railway."
        : "Failed to load orders";
    return NextResponse.json({ error: hint }, { status: 500 });
  }
}
