import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkoutInitSchema } from "@/lib/validators";
import { getRazorpay } from "@/lib/razorpay";
import { requireAuth } from "@/lib/auth-helpers";
import type { Prisma } from "@prisma/client";
import { validateCartVariants } from "@/lib/checkout-variants";
import { computeCheckoutPricing } from "@/lib/checkout-pricing";
import { allocateOrderNumber } from "@/lib/order-number";
import { pushOrderToShiprocket } from "@/lib/push-order-to-shiprocket";
import { deliverOrderConfirmationEmailOnce } from "@/lib/deliver-order-confirmation-email-once";
import { deliverShiprocketBookingEmailOnce } from "@/lib/deliver-shiprocket-booking-email-once";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = checkoutInitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { items, shippingAddress, paymentMethod } = parsed.data;
  const { session, error: authError } = await requireAuth();
  if (authError) {
    return NextResponse.json({ error: "Sign in to place an order." }, { status: 401 });
  }
  const email = session!.user.email;

  if (!email?.trim()) {
    return NextResponse.json({ error: "Account email is required." }, { status: 400 });
  }

  const lineCreates: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
    image?: string;
    nailShape?: string;
    nailSize?: string;
  }> = [];

  for (const line of items) {
    const product = await prisma.product.findUnique({
      where: { id: line.productId },
    });
    if (!product) {
      return NextResponse.json(
        { error: `Product not found for line item` },
        { status: 400 }
      );
    }
    const v = validateCartVariants(product, line.nailShape, line.nailSize);
    if (!v.ok) {
      return NextResponse.json({ error: v.error }, { status: 400 });
    }
    const imgs = (product.images as unknown as string[]) ?? [];
    const ns = line.nailShape?.trim();
    const nz = line.nailSize?.trim();
    const bits = [ns, nz].filter(Boolean);
    const displayName =
      bits.length > 0 ? `${product.name} (${bits.join(" · ")})` : product.name;
    lineCreates.push({
      productId: product.id,
      name: displayName,
      quantity: line.quantity,
      price: product.price,
      image: imgs[0],
      nailShape: ns || undefined,
      nailSize: nz || undefined,
    });
  }

  const pricing = computeCheckoutPricing(
    lineCreates.map((l) => ({ price: l.price, quantity: l.quantity })),
    paymentMethod
  );
  const totalAmount = pricing.total;

  const shippingPayload = {
    ...shippingAddress,
    checkoutPricing: {
      subtotal: pricing.subtotal,
      secondSetDiscount: pricing.secondSetDiscount,
      prepaidDiscount: pricing.prepaidDiscount,
      codSurcharge: pricing.codSurcharge,
      total: pricing.total,
      paymentMethod,
    },
  };

  if (paymentMethod === "cod") {
    const orderNumber = await allocateOrderNumber();
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: session!.user.id,
        email,
        totalAmount,
        paymentStatus: "COD",
        orderStatus: "Pending",
        shippingAddress: shippingPayload as Prisma.InputJsonValue,
        items: {
          create: lineCreates.map((i) => ({
            productId: i.productId,
            name: i.name,
            quantity: i.quantity,
            price: i.price,
            image: i.image,
            nailShape: i.nailShape,
            nailSize: i.nailSize,
          })),
        },
      },
    });

    const sr = await pushOrderToShiprocket(order.id);
    if (!sr.ok) {
      console.error("Shiprocket COD sync failed:", sr.reason);
    }
    await deliverOrderConfirmationEmailOnce(order.id);
    await deliverShiprocketBookingEmailOnce(order.id);

    return NextResponse.json({
      ok: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentMethod: "cod",
      pricing,
      shiprocketSynced: sr.ok,
      shiprocketError: sr.ok ? undefined : sr.reason,
    });
  }

  const orderNumber = await allocateOrderNumber();
  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId: session!.user.id,
      email,
      totalAmount,
      paymentStatus: "Pending",
      orderStatus: "Pending",
      shippingAddress: shippingPayload as Prisma.InputJsonValue,
      items: {
        create: lineCreates.map((i) => ({
          productId: i.productId,
          name: i.name,
          quantity: i.quantity,
          price: i.price,
          image: i.image,
          nailShape: i.nailShape,
          nailSize: i.nailSize,
        })),
      },
    },
  });

  const amountPaise = Math.round(totalAmount * 100);
  let razorpayOrderId: string;
  try {
    const rp = getRazorpay();
    const rpOrder = await rp.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: order.id.slice(0, 18),
      notes: {
        orderId: order.id,
      },
    });
    razorpayOrderId = rpOrder.id as string;
  } catch (e) {
    console.error("Razorpay order create failed", e);
    await prisma.order.delete({ where: { id: order.id } }).catch(() => {});
    return NextResponse.json(
      { error: "Payment provider unavailable. Try again later." },
      { status: 503 }
    );
  }

  await prisma.order.update({
    where: { id: order.id },
    data: { razorpayOrderId },
  });

  return NextResponse.json({
    orderId: order.id,
    orderNumber: order.orderNumber,
    razorpayOrderId,
    amount: amountPaise,
    currency: "INR",
    keyId: process.env.RAZORPAY_KEY_ID,
    paymentMethod: "prepaid",
    pricing,
  });
}
