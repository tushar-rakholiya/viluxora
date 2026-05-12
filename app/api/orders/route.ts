import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireAdmin } from "@/lib/auth-helpers";
import { orderToClient } from "@/lib/serialize";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin.error) {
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
}
