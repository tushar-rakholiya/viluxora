import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { razorpayVerifySchema } from "@/lib/validators";
import { verifyRazorpaySignature } from "@/lib/payment-verify";
import { GENERIC_SERVER_ERROR } from "@/lib/api-errors";
import { deliverOrderConfirmationEmailOnce } from "@/lib/deliver-order-confirmation-email-once";
import { deliverShiprocketBookingEmailOnce } from "@/lib/deliver-shiprocket-booking-email-once";
import { pushOrderToShiprocket } from "@/lib/push-order-to-shiprocket";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = razorpayVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } =
    parsed.data;

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    console.error("checkout/verify: RAZORPAY_KEY_SECRET is not set");
    return NextResponse.json({ error: GENERIC_SERVER_ERROR }, { status: 500 });
  }

  const valid = verifyRazorpaySignature(
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    secret
  );
  if (!valid) {
    return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.razorpayOrderId !== razorpay_order_id) {
    return NextResponse.json({ error: "Order mismatch" }, { status: 400 });
  }

  if (order.paymentStatus === "Paid") {
    return NextResponse.json({ ok: true, orderId: order.id });
  }

  await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: "Paid",
      orderStatus: "Paid",
      razorpayPaymentId: razorpay_payment_id,
    },
  });

  const sr = await pushOrderToShiprocket(order.id);
  if (!sr.ok) {
    console.error("Shiprocket sync failed (order still paid):", sr.reason);
  }

  await deliverOrderConfirmationEmailOnce(order.id);
  await deliverShiprocketBookingEmailOnce(order.id);

  return NextResponse.json({ ok: true, orderId: order.id });
}
