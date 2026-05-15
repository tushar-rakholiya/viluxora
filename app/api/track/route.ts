import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { shiprocketTrackByAwb } from "@/lib/shiprocket";
import { awbFromTrackingUrl } from "@/lib/awb-from-tracking-url";
import { parseShiprocketTrackPayload } from "@/lib/parse-shiprocket-track";
import { mapOrderItems, type TrackOrderSuccess } from "@/lib/track-order-api";

type ShippingAddr = {
  fullName?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
};

async function fetchShiprocketTrack(awb: string) {
  const raw = await shiprocketTrackByAwb(awb);
  if (raw.parse_error) return undefined;
  const parsed = parseShiprocketTrackPayload(raw);
  return {
    currentStatus: parsed.currentStatus,
    etd: parsed.etd,
    trackUrl: parsed.trackUrl,
    activities: parsed.activities,
  };
}

function orderBelongsToUser(
  order: { userId: string | null; email: string | null },
  userId: string,
  userEmail?: string | null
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

  const { mode, value, email } = body as {
    mode?: string;
    value?: string;
    email?: string;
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
    try {
      const shiprocket = await fetchShiprocketTrack(awb);
      if (!shiprocket) {
        return NextResponse.json(
          { error: "Could not load courier tracking. Try again later." },
          { status: 503 }
        );
      }
      return NextResponse.json({
        ok: true,
        mode: "awb",
        awb,
        shiprocket,
        trackingUrl: shiprocket.trackUrl ?? `https://shiprocket.co/tracking/${awb}`,
      });
    } catch (e) {
      console.error("[track] awb", e);
      return NextResponse.json(
        { error: "Courier tracking is unavailable. Check the AWB or try your order ID." },
        { status: 503 }
      );
    }
  }

  if (mode === "order" || mode === "orderId" || !mode) {
    const orderId = value.trim();
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found. Use the order ID from your Vi.Luxora confirmation email." },
        { status: 404 }
      );
    }

    const owned =
      sessionUserId &&
      orderBelongsToUser(order, sessionUserId, sessionEmail);

    const emailNorm = email?.toLowerCase().trim();
    const orderEmail = order.email?.toLowerCase().trim();

    if (!owned) {
      if (!emailNorm) {
        return NextResponse.json(
          {
            error:
              "Enter the email used at checkout to view this order, or sign in to your account.",
          },
          { status: 403 }
        );
      }
      if (!orderEmail || orderEmail !== emailNorm) {
        return NextResponse.json(
          { error: "Order ID and email do not match our records." },
          { status: 403 }
        );
      }
    }

    const addr = order.shippingAddress as ShippingAddr | null;
    const resolvedAwb = awbFromTrackingUrl(order.trackingUrl);

    const payload: TrackOrderSuccess = {
      ok: true,
      order: {
        id: order.id,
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
      try {
        const shiprocket = await fetchShiprocketTrack(resolvedAwb);
        if (shiprocket) {
          payload.shiprocket = shiprocket;
          if (shiprocket.trackUrl && !payload.order.trackingUrl) {
            payload.order.trackingUrl = shiprocket.trackUrl;
          }
        }
      } catch (e) {
        console.error("[track] order shiprocket", orderId, e);
      }
    }

    return NextResponse.json(payload);
  }

  return NextResponse.json({ error: "Invalid tracking mode." }, { status: 400 });
}
