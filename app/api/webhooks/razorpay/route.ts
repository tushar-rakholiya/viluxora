import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { pushOrderToShiprocket } from "@/lib/push-order-to-shiprocket";
import { deliverOrderConfirmationEmailOnce } from "@/lib/deliver-order-confirmation-email-once";
import { deliverShiprocketBookingEmailOnce } from "@/lib/deliver-shiprocket-booking-email-once";

export async function POST(req: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const rawBody = await req.text();

  if (webhookSecret) {
    const sig = req.headers.get("x-razorpay-signature");
    if (!sig) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }
    const expected = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");
    try {
      const a = Buffer.from(expected, "utf8");
      const b = Buffer.from(sig, "utf8");
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return NextResponse.json({ error: "Bad signature" }, { status: 400 });
      }
    } catch {
      return NextResponse.json({ error: "Bad signature" }, { status: 400 });
    }
  }

  let payload: {
    event?: string;
    payload?: { payment?: { entity?: Record<string, unknown> } };
  };
  try {
    payload = JSON.parse(rawBody) as typeof payload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = payload.event;
  const payment = payload.payload?.payment?.entity;
  if (event === "payment.captured" && payment) {
    const notes = payment.notes as { orderId?: string; orderMongoId?: string } | undefined;
    const orderId = notes?.orderId ?? notes?.orderMongoId;
    const razorpayOrderId = payment.order_id as string | undefined;
    const razorpayPaymentId = payment.id as string | undefined;

    if (orderId && razorpayOrderId) {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (
        order &&
        order.paymentStatus !== "Paid" &&
        order.razorpayOrderId === razorpayOrderId
      ) {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "Paid",
            orderStatus: "Paid",
            razorpayPaymentId,
          },
        });

        try {
          const sr = await pushOrderToShiprocket(order.id);
          if (!sr.ok) {
            console.error("Shiprocket webhook sync failed:", sr.reason);
          }
        } catch (e) {
          console.error("Shiprocket webhook flow error:", e);
        }

        await deliverOrderConfirmationEmailOnce(order.id);
        await deliverShiprocketBookingEmailOnce(order.id);
      }
    }
  }

  return NextResponse.json({ received: true });
}
