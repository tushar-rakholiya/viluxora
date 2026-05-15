import { NextResponse, after } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAuth } from "@/lib/auth-helpers";
import { orderStatusUpdateSchema } from "@/lib/validators";
import { orderToClient } from "@/lib/serialize";
import { shiprocketTrackingUrlFromAwb } from "@/lib/shiprocket-tracking-url";
import { awbFromTrackingUrl } from "@/lib/awb-from-tracking-url";
import { deliverOrderShippedEmailOnce } from "@/lib/deliver-order-shipped-email-once";
import { deliverOrderAwbUpdateEmail } from "@/lib/deliver-order-awb-update-email";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;

  const admin = await requireAdmin();
  const userAuth = await requireAuth();

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!admin.error) {
    return NextResponse.json({ order: orderToClient(order) });
  }

  if (userAuth.error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const uid = userAuth.session!.user.id;
  const email = userAuth.session!.user.email?.toLowerCase();

  const owns =
    order.userId === uid ||
    (!!email && order.email?.toLowerCase() === email);

  if (!owns) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ order: orderToClient(order) });
}

export async function PATCH(req: Request, { params }: Params) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }

  const { id } = await params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = orderStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const awbTrim = parsed.data.awb?.trim();
  const markingShipped = parsed.data.orderStatus === "Shipped";
  const willHaveTracking = Boolean(awbTrim || existing.trackingUrl);

  if (markingShipped && !willHaveTracking) {
    return NextResponse.json(
      { error: "AWB is required when marking an order as Shipped" },
      { status: 400 }
    );
  }

  const data: {
    orderStatus?: string;
    paymentStatus?: string;
    trackingUrl?: string;
  } = {};
  if (parsed.data.orderStatus) data.orderStatus = parsed.data.orderStatus;
  if (parsed.data.paymentStatus) data.paymentStatus = parsed.data.paymentStatus;
  if (awbTrim) data.trackingUrl = shiprocketTrackingUrlFromAwb(awbTrim);

  const wasShipped = existing.orderStatus === "Shipped";
  const prevAwb = awbFromTrackingUrl(existing.trackingUrl);
  const isAwbOnlyUpdate = Boolean(awbTrim && wasShipped && !markingShipped);

  try {
    const order = await prisma.order.update({
      where: { id },
      data,
      include: { items: true },
    });

    let emailQueued = false;

    if (order.email && order.trackingUrl && order.orderStatus === "Shipped") {
      if (markingShipped && !wasShipped) {
        emailQueued = true;
        after(() => {
          void deliverOrderShippedEmailOnce(order.id);
        });
      } else if (isAwbOnlyUpdate || (awbTrim && wasShipped)) {
        // Admin updated AWB on an already-shipped order — always email customer.
        emailQueued = true;
        after(() => {
          void deliverOrderAwbUpdateEmail(order.id);
        });
      }
    }

    return NextResponse.json({
      order: orderToClient(order),
      emailQueued,
      awb: awbFromTrackingUrl(order.trackingUrl) ?? prevAwb,
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }

  const { id } = await params;
  try {
    await prisma.order.delete({ where: { id } });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
