import type { OrderItem } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { shiprocketCreateOrder } from "@/lib/shiprocket";

export type OrderShippingAddress = {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  phone: string;
};

export function parseOrderShippingAddress(raw: unknown): OrderShippingAddress | null {
  if (!raw || typeof raw !== "object") return null;
  const a = raw as Record<string, unknown>;
  const fullName = typeof a.fullName === "string" ? a.fullName.trim() : "";
  const addressLine1 = typeof a.addressLine1 === "string" ? a.addressLine1.trim() : "";
  const city = typeof a.city === "string" ? a.city.trim() : "";
  const state = typeof a.state === "string" ? a.state.trim() : "";
  const pincode = typeof a.pincode === "string" ? a.pincode.replace(/\D/g, "").slice(0, 6) : "";
  const phone = typeof a.phone === "string" ? a.phone.replace(/\D/g, "").slice(-10) : "";
  if (!fullName || !addressLine1 || !city || !state || pincode.length !== 6 || phone.length < 10) {
    return null;
  }
  const countryRaw = typeof a.country === "string" ? a.country.trim() : "";
  return {
    fullName,
    addressLine1,
    addressLine2: typeof a.addressLine2 === "string" ? a.addressLine2.trim() : undefined,
    city,
    state,
    pincode,
    country: countryRaw || "India",
    phone,
  };
}

function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  return {
    first: parts[0] || fullName,
    last: parts.slice(1).join(" ") || "Customer",
  };
}

/**
 * Create / sync a Vi.Luxora order in Shiprocket (Prepaid after payment, COD on place order).
 * Skips if already synced. Requires SHIPROCKET_EMAIL, SHIPROCKET_PASSWORD, SHIPROCKET_PICKUP_LOCATION in env.
 */
export async function pushOrderToShiprocket(
  orderId: string,
): Promise<{ ok: true; shiprocketOrderId?: string } | { ok: false; reason: string }> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) return { ok: false, reason: "Order not found" };
  if (order.shiprocketOrderId?.trim()) {
    return { ok: true, shiprocketOrderId: order.shiprocketOrderId };
  }

  const isCod = order.paymentStatus === "COD";
  const isPrepaid = order.paymentStatus === "Paid";
  if (!isCod && !isPrepaid) {
    return { ok: false, reason: "Order payment not complete" };
  }

  const addr = parseOrderShippingAddress(order.shippingAddress);
  if (!addr) {
    return { ok: false, reason: "Invalid shipping address on order" };
  }

  if (!process.env.SHIPROCKET_EMAIL || !process.env.SHIPROCKET_PASSWORD) {
    console.error("[pushOrderToShiprocket] SHIPROCKET_EMAIL / SHIPROCKET_PASSWORD not set");
    return { ok: false, reason: "Shiprocket credentials not configured" };
  }

  const pickup = process.env.SHIPROCKET_PICKUP_LOCATION?.trim() || "Primary";
  const { first, last } = splitName(addr.fullName);
  const channelOrderId = order.orderNumber ?? order.id;

  try {
    const sr = await shiprocketCreateOrder({
      orderId: channelOrderId,
      orderDate: order.createdAt.toISOString().slice(0, 19).replace("T", " "),
      pickupLocation: pickup,
      billing_customer_name: first,
      billing_last_name: last,
      billing_address: addr.addressLine1,
      billing_address_2: addr.addressLine2,
      billing_city: addr.city,
      billing_pincode: addr.pincode,
      billing_state: addr.state,
      billing_country: addr.country,
      billing_phone: addr.phone,
      billing_email: order.email?.trim() || "orders@viluxora.in",
      order_items: order.items.map((i: OrderItem) => ({
        name: i.name.slice(0, 200),
        sku: i.productId ?? channelOrderId,
        units: i.quantity,
        selling_price: i.price,
      })),
      payment_method: isCod ? "COD" : "Prepaid",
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

    console.info(
      "[pushOrderToShiprocket] synced",
      order.id,
      "→ SR",
      sr.order_id ?? "?",
      "pickup",
      pickup,
    );

    return { ok: true, shiprocketOrderId: sr.order_id != null ? String(sr.order_id) : undefined };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[pushOrderToShiprocket]", order.id, msg);
    return { ok: false, reason: msg };
  }
}
