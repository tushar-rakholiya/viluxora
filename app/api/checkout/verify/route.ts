import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { razorpayVerifySchema } from "@/lib/validators";
import { verifyRazorpaySignature } from "@/lib/payment-verify";
import { shiprocketCreateOrder } from "@/lib/shiprocket";
import { GENERIC_SERVER_ERROR } from "@/lib/api-errors";
import { deliverOrderConfirmationEmailOnce } from "@/lib/deliver-order-confirmation-email-once";
import { deliverShiprocketBookingEmailOnce } from "@/lib/deliver-shiprocket-booking-email-once";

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

  try {
    const addr = order.shippingAddress as unknown as {
      fullName: string;
      addressLine1: string;
      addressLine2?: string;
      city: string;
      state: string;
      pincode: string;
      country: string;
      phone: string;
    };
    const pickup = process.env.SHIPROCKET_PICKUP_LOCATION || "Primary";
    const sr = await shiprocketCreateOrder({
      orderId: order.orderNumber ?? order.id,
      orderDate: new Date().toISOString().slice(0, 19).replace("T", " "),
      pickupLocation: pickup,
      billing_customer_name: addr.fullName.split(" ")[0] || addr.fullName,
      billing_last_name: addr.fullName.split(" ").slice(1).join(" ") || "Customer",
      billing_address: addr.addressLine1,
      billing_address_2: addr.addressLine2,
      billing_city: addr.city,
      billing_pincode: addr.pincode,
      billing_state: addr.state,
      billing_country: addr.country,
      billing_phone: addr.phone,
      billing_email: order.email || "orders@viluxora.in",
      order_items: order.items.map((i) => ({
        name: i.name,
        sku: i.productId ?? undefined,
        units: i.quantity,
        selling_price: i.price,
      })),
      payment_method: "Prepaid",
      sub_total: order.totalAmount,
      weight: 0.2,
      length: 20,
      breadth: 15,
      height: 3,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: {
        shiprocketOrderId: sr.order_id != null ? String(sr.order_id) : undefined,
        shippingId: sr.shipment_id != null ? String(sr.shipment_id) : undefined,
        trackingUrl: sr.awb_code
          ? `https://shiprocket.co/tracking/${sr.awb_code}`
          : undefined,
      },
    });
  } catch (e) {
    console.error("Shiprocket error (order still paid):", e);
  }

  await deliverOrderConfirmationEmailOnce(order.id);
  await deliverShiprocketBookingEmailOnce(order.id);

  return NextResponse.json({ ok: true, orderId: order.id });
}
