import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { shiprocketTrackByAwb } from "@/lib/shiprocket";

/**
 * Track by order id (our DB) or AWB via Shiprocket.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { mode, value } = body as { mode?: string; value?: string };
  if (!value?.trim()) {
    return NextResponse.json({ error: "value required" }, { status: 400 });
  }

  if (mode === "order" || mode === "orderId") {
    const order = await prisma.order.findUnique({
      where: { id: value.trim() },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({
      source: "database",
      order: {
        id: order.id,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        totalAmount: order.totalAmount,
        createdAt: order.createdAt,
        trackingUrl: order.trackingUrl,
        razorpayPaymentId: order.razorpayPaymentId,
      },
    });
  }

  if (mode === "awb") {
    try {
      const data = await shiprocketTrackByAwb(value.trim());
      return NextResponse.json({ source: "shiprocket", data });
    } catch (e) {
      console.error(e);
      return NextResponse.json(
        { error: "Could not track AWB. Check Shiprocket credentials." },
        { status: 503 }
      );
    }
  }

  return NextResponse.json({ error: "mode must be order or awb" }, { status: 400 });
}
