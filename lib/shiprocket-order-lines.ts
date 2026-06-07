import type { Order, OrderItem } from "@prisma/client";

type CheckoutPricingSnap = {
  subtotal?: number;
  secondSetDiscount?: number;
  prepaidDiscount?: number;
  codSurcharge?: number;
  total?: number;
};

export type ShiprocketLineItem = {
  name: string;
  sku: string;
  units: number;
  selling_price: number;
};

export function readCheckoutPricing(shippingAddress: unknown): CheckoutPricingSnap | undefined {
  if (!shippingAddress || typeof shippingAddress !== "object") return undefined;
  const cp = (shippingAddress as Record<string, unknown>).checkoutPricing;
  if (!cp || typeof cp !== "object") return undefined;
  return cp as CheckoutPricingSnap;
}

/** Line items + discount fields that match Shiprocket validation (sub_total = sum of items). */
export function buildShiprocketLineItems(order: Order & { items: OrderItem[] }): {
  items: ShiprocketLineItem[];
  subTotal: number;
  totalDiscount: number;
} {
  const channelRef = order.orderNumber ?? order.id.slice(-8);
  const pricing = readCheckoutPricing(order.shippingAddress);

  const items: ShiprocketLineItem[] = order.items.map((i, idx) => ({
    name: i.name.slice(0, 200),
    sku: (i.productId ? i.productId.slice(0, 24) : `VLX-${channelRef}-${idx + 1}`).slice(0, 50),
    units: Math.max(1, i.quantity),
    selling_price: i.price,
  }));

  const codFee =
    order.paymentStatus === "COD" && typeof pricing?.codSurcharge === "number"
      ? pricing.codSurcharge
      : 0;
  if (codFee > 0) {
    items.push({
      name: "COD handling fee",
      sku: "VLX-COD",
      units: 1,
      selling_price: codFee,
    });
  }

  const subTotal = round2(items.reduce((s, l) => s + l.selling_price * l.units, 0));
  const totalDiscount = round2(
    (typeof pricing?.secondSetDiscount === "number" ? pricing.secondSetDiscount : 0) +
      (typeof pricing?.prepaidDiscount === "number" ? pricing.prepaidDiscount : 0),
  );

  return { items, subTotal, totalDiscount };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
