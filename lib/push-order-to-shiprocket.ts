import type { Order, OrderItem } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { shiprocketCreateOrder, shiprocketListPickupLocations } from "@/lib/shiprocket";
import { buildShiprocketLineItems } from "@/lib/shiprocket-order-lines";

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
  const phoneRaw = typeof a.phone === "string" ? a.phone.replace(/\D/g, "") : "";
  const phone = phoneRaw.length >= 10 ? phoneRaw.slice(-10) : phoneRaw;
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

async function resolvePickupLocation(): Promise<string> {
  const preferred = process.env.SHIPROCKET_PICKUP_LOCATION?.trim();
  let pickups: string[] = [];
  try {
    pickups = await shiprocketListPickupLocations();
  } catch (e) {
    console.error("[resolvePickupLocation] list failed", e);
  }

  if (preferred) {
    const match = pickups.find((p) => p.toLowerCase() === preferred.toLowerCase());
    if (match) return match;
    if (pickups.length === 0) return preferred;
  }

  if (pickups.length > 0) {
    const primary = pickups.find((p) => p.toLowerCase() === "primary");
    return primary ?? pickups[0]!;
  }

  return preferred || "Primary";
}

/**
 * Create / sync a Vi.Luxora order in Shiprocket (Prepaid after payment, COD on place order).
 */
export async function pushOrderToShiprocket(
  orderId: string,
  opts?: { force?: boolean },
): Promise<{ ok: true; shiprocketOrderId?: string } | { ok: false; reason: string }> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) return { ok: false, reason: "Order not found" };
  if (order.shiprocketOrderId?.trim() && !opts?.force) {
    return { ok: true, shiprocketOrderId: order.shiprocketOrderId };
  }

  const isCod = order.paymentStatus === "COD";
  const isPrepaid = order.paymentStatus === "Paid";
  if (!isCod && !isPrepaid) {
    return { ok: false, reason: "Order payment not complete (need Paid or COD)" };
  }

  if (!order.items.length) {
    return { ok: false, reason: "Order has no line items" };
  }

  const addr = parseOrderShippingAddress(order.shippingAddress);
  if (!addr) {
    return {
      ok: false,
      reason:
        "Invalid shipping address (need name, address, city, state, 6-digit pincode, 10-digit phone)",
    };
  }

  if (!process.env.SHIPROCKET_EMAIL?.trim() || !process.env.SHIPROCKET_PASSWORD?.trim()) {
    return {
      ok: false,
      reason:
        "Shiprocket not configured on Vercel. Add SHIPROCKET_EMAIL + SHIPROCKET_PASSWORD (API User from Shiprocket → Settings → API, not panel login).",
    };
  }

  const pickup = await resolvePickupLocation();
  const { first, last } = splitName(addr.fullName);
  const channelOrderId = order.orderNumber ?? order.id;
  const { items, subTotal, totalDiscount } = buildShiprocketLineItems(order);

  const attempts: string[] = [pickup];
  try {
    const all = await shiprocketListPickupLocations();
    for (const p of all) {
      if (!attempts.includes(p)) attempts.push(p);
    }
  } catch {
    /* ignore */
  }

  let lastError = "Unknown Shiprocket error";

  for (const pickupLocation of attempts) {
    try {
      const sr = await shiprocketCreateOrder({
        orderId: channelOrderId,
        orderDate: order.createdAt.toISOString().slice(0, 19).replace("T", " "),
        pickupLocation,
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
        order_items: items,
        payment_method: isCod ? "COD" : "Prepaid",
        sub_total: subTotal,
        total_discount: totalDiscount,
        weight: 0.2,
        length: 20,
        breadth: 15,
        height: 3,
      });

      if (!sr.order_id) {
        lastError = "Shiprocket accepted request but returned no order id — check Shiprocket → All Orders";
        continue;
      }

      await prisma.order.update({
        where: { id: order.id },
        data: {
          shiprocketOrderId: String(sr.order_id),
          shippingId: sr.shipment_id != null ? String(sr.shipment_id) : undefined,
          trackingUrl: sr.awb_code
            ? `https://shiprocket.co/tracking/${sr.awb_code}`
            : undefined,
        },
      });

      console.info("[pushOrderToShiprocket] synced", order.id, "→ SR", sr.order_id, "pickup", pickupLocation);
      return { ok: true, shiprocketOrderId: String(sr.order_id) };
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
      const pickupError = /pickup/i.test(lastError);
      if (!pickupError) break;
    }
  }

  console.error("[pushOrderToShiprocket]", order.id, lastError);
  return { ok: false, reason: lastError };
}
