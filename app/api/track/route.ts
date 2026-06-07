import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { awbFromTrackingUrl } from "@/lib/awb-from-tracking-url";
import { shiprocketTrackingUrlFromAwb } from "@/lib/shiprocket-tracking-url";
import { fetchShiprocketTrack } from "@/lib/fetch-shiprocket-track";
import { mapOrderItems, type TrackOrderSuccess } from "@/lib/track-order-api";
import { findOrderByIdOrNumber } from "@/lib/order-number";

type ShippingAddr = {
  fullName?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
};

function orderBelongsToUser(
  order: { userId: string | null; email: string | null },
  userId: string,
  userEmail?: string | null,
): boolean {
  if (order.userId && order.userId === userId) return true;
  const oe = order.email?.toLowerCase().trim();
  const ue = userEmail?.toLowerCase().trim();
  return Boolean(oe && ue && oe === ue);
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { mode, value, email, pincode, city, state } = body as {
    mode?: string;
    value?: string;
    email?: string;
    pincode?: string;
    city?: string;
    state?: string;
  };

  if (!value?.trim()) {
    return NextResponse.json({ error: "Please enter an order ID or AWB." }, { status: 400 });
  }

  const secret = process.env.NEXTAUTH_SECRET;
  const token = secret ? await getToken({ req, secret }) : null;
  const sessionUserId = token?.sub;
  const sessionEmail =
    typeof token?.email === "string" ? token.email.toLowerCase().trim() : undefined;

    if (mode === "awb") {
    const awb = value.trim();
    const trackingUrl = shiprocketTrackingUrlFromAwb(awb);
    const shiprocket = await fetchShiprocketTrack(awb, {
      pincode: pincode?.trim(),
      city: city?.trim(),
      state: state?.trim(),
    });

    return NextResponse.json({
      ok: true,
      mode: "awb",
      awb,
      shiprocket: shiprocket ?? { trackUrl: trackingUrl, activities: [] },
      trackingUrl: shiprocket?.trackUrl ?? trackingUrl,
    });
  }

  if (mode === "order" || mode === "orderId" || !mode) {
    const orderId = value.trim();
    const order = await findOrderByIdOrNumber(orderId, prisma, { items: true });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found. Use the numeric order ID from your Vi.Luxora confirmation email." },
        { status: 404 },
      );
    }

    const owned =
      sessionUserId && orderBelongsToUser(order, sessionUserId, sessionEmail);

    const emailNorm = email?.toLowerCase().trim();
    const orderEmail = order.email?.toLowerCase().trim();

    if (!owned) {
      if (!emailNorm) {
        return NextResponse.json(
          {
            error:
              "Enter the email used at checkout to view this order, or sign in to your account.",
          },
          { status: 403 },
        );
      }
      if (!orderEmail || orderEmail !== emailNorm) {
        return NextResponse.json(
          { error: "Order ID and email do not match our records." },
          { status: 403 },
        );
      }
    }

    const addr = order.shippingAddress as ShippingAddr | null;
    const resolvedAwb = awbFromTrackingUrl(order.trackingUrl);

    const payload: TrackOrderSuccess = {
      ok: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber ?? undefined,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        totalAmount: order.totalAmount,
        createdAt: order.createdAt.toISOString(),
        shiprocketOrderId: order.shiprocketOrderId ?? undefined,
        shipmentId: order.shippingId ?? undefined,
        awb: resolvedAwb,
        trackingUrl: order.trackingUrl ?? undefined,
        razorpayPaymentId: order.razorpayPaymentId ?? undefined,
        items: mapOrderItems(order.items),
        shipping:
          addr && typeof addr === "object"
            ? {
                fullName: addr.fullName,
                city: addr.city,
                state: addr.state,
                pincode: addr.pincode,
                country: addr.country,
              }
            : undefined,
      },
    };

    if (resolvedAwb) {
      const shiprocket = await fetchShiprocketTrack(resolvedAwb, {
        city: addr?.city,
        state: addr?.state,
        pincode: addr?.pincode,
      });
      if (shiprocket) {
        payload.shiprocket = shiprocket;
        payload.order.trackingUrl = shiprocket.trackUrl ?? payload.order.trackingUrl;
      }
    }

    return NextResponse.json(payload);
  }

  return NextResponse.json({ error: "Invalid tracking mode." }, { status: 400 });
}
