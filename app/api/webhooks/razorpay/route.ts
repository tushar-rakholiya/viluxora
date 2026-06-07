import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { shiprocketCreateOrder } from "@/lib/shiprocket";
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
          console.error("Shiprocket webhook flow error:", e);
        }

        await deliverOrderConfirmationEmailOnce(order.id);
        await deliverShiprocketBookingEmailOnce(order.id);
      }
    }
  }

  return NextResponse.json({ received: true });
}
