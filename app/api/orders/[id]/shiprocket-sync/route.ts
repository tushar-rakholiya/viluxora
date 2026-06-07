import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminRoute } from "@/lib/admin-route-auth";
import { orderToClient } from "@/lib/serialize";
import { pushOrderToShiprocket } from "@/lib/push-order-to-shiprocket";

type Params = { params: Promise<{ id: string }> };

/** Admin: manually send or retry Shiprocket sync for an order. */
export async function POST(req: Request, { params }: Params) {
  const auth = await requireAdminRoute(req);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, select: { id: true, shiprocketOrderId: true } });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const force = order.shiprocketOrderId ? true : false;
  const result = await pushOrderToShiprocket(id, { force });

  const updated = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: result.reason,
        order: updated ? orderToClient(updated) : undefined,
      },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    shiprocketOrderId: result.shiprocketOrderId,
    order: updated ? orderToClient(updated) : undefined,
  });
}
