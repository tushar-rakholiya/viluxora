import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAuth } from "@/lib/auth-helpers";
import { requireAdminRoute } from "@/lib/admin-route-auth";
import { jsonFromPrismaDeleteError } from "@/lib/prisma-mutation-error";
import { orderStatusUpdateSchema } from "@/lib/validators";
import { orderToClient } from "@/lib/serialize";
import { shiprocketTrackingUrlFromAwb } from "@/lib/shiprocket-tracking-url";
import { awbFromTrackingUrl } from "@/lib/awb-from-tracking-url";
import { deliverOrderShippedEmailOnce } from "@/lib/deliver-order-shipped-email-once";
import { deliverOrderAwbUpdateEmail } from "@/lib/deliver-order-awb-update-email";

type Params = { params: Promise<{ id: string }> };

export const maxDuration = 30;

/**
 * Order PATCH — AWB / Shipped emails only (send-order-tracking-email).
 * Newsletter emails use POST /api/newsletter — separate flow.
 */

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
  const auth = await requireAdminRoute(req);
  if (!auth.ok) return auth.response;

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

  try {
    const order = await prisma.order.update({
      where: { id },
      data,
      include: { items: true },
    });

    let emailSent = false;
    let emailError: string | undefined;

    const shouldTryEmail =
      Boolean(order.email?.trim()) &&
      Boolean(order.trackingUrl) &&
      order.orderStatus === "Shipped" &&
      (markingShipped || Boolean(awbTrim));

    if (shouldTryEmail) {
      const emailResult =
        markingShipped && !wasShipped
          ? await deliverOrderShippedEmailOnce(order.id)
          : awbTrim
            ? await deliverOrderAwbUpdateEmail(order.id)
            : { ok: false as const, message: "No AWB provided." };

      emailSent = emailResult.ok;
      if (!emailResult.ok) {
        emailError = emailResult.message;
      }
    }

    const status = emailError ? 502 : 200;

    return NextResponse.json(
      {
        order: orderToClient(order),
        emailSent,
        emailError,
        awb: awbFromTrackingUrl(order.trackingUrl) ?? prevAwb,
      },
      { status }
    );
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}

export async function DELETE(req: Request, { params }: Params) {
  const auth = await requireAdminRoute(req);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const existing = await prisma.order.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  try {
    await prisma.order.delete({ where: { id } });
  } catch (e) {
    const { status, error } = jsonFromPrismaDeleteError(e, "Order");
    console.error("[DELETE /api/orders/:id]", id, e);
    return NextResponse.json({ error }, { status });
  }
  return NextResponse.json({ ok: true });
}
