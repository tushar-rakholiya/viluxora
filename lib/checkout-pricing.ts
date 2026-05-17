/** Buy 1 full price — cheaper item in each pair gets this % off. */
export const SECOND_ITEM_DISCOUNT_PERCENT = 40;

/** Razorpay (UPI / card / netbanking / wallet) — not on COD. */
export const PREPAID_ONLINE_DISCOUNT_INR = 100;

/** Extra charge for cash on delivery (no prepaid discount). */
export const COD_SURCHARGE_INR = 50;

export type PaymentMethod = "prepaid" | "cod";

export type CartLineForPricing = {
  price: number;
  quantity: number;
};

export type CheckoutPricing = {
  subtotal: number;
  secondSetDiscount: number;
  prepaidDiscount: number;
  codSurcharge: number;
  total: number;
  unitCount: number;
  secondSetApplied: boolean;
  prepaidApplied: boolean;
  codApplied: boolean;
};

export function expandUnitPrices(lines: CartLineForPricing[]): number[] {
  const units: number[] = [];
  for (const line of lines) {
    const qty = Math.max(1, Math.floor(line.quantity) || 1);
    for (let i = 0; i < qty; i++) units.push(line.price);
  }
  return units;
}

/** Pairs highest-first: 1st full price, 2nd (cheaper in pair) gets 40% off. */
export function computeSecondSetDiscount(unitPrices: number[]): number {
  if (unitPrices.length < 2) return 0;
  const sorted = [...unitPrices].sort((a, b) => b - a);
  let discount = 0;
  for (let i = 1; i < sorted.length; i += 2) {
    discount += sorted[i]! * (SECOND_ITEM_DISCOUNT_PERCENT / 100);
  }
  return roundInr(discount);
}

export function computeCheckoutPricing(
  lines: CartLineForPricing[],
  paymentMethod: PaymentMethod = "prepaid"
): CheckoutPricing {
  const units = expandUnitPrices(lines);
  const subtotal = roundInr(units.reduce((s, p) => s + p, 0));
  const secondSetDiscount = computeSecondSetDiscount(units);
  const afterSecond = subtotal - secondSetDiscount;

  const prepaidDiscount =
    paymentMethod === "prepaid"
      ? Math.min(PREPAID_ONLINE_DISCOUNT_INR, Math.max(0, afterSecond))
      : 0;
  const codSurcharge = paymentMethod === "cod" ? COD_SURCHARGE_INR : 0;
  const total = Math.max(0, roundInr(afterSecond - prepaidDiscount + codSurcharge));

  return {
    subtotal,
    secondSetDiscount,
    prepaidDiscount,
    codSurcharge,
    total,
    unitCount: units.length,
    secondSetApplied: units.length >= 2,
    prepaidApplied: prepaidDiscount > 0,
    codApplied: codSurcharge > 0,
  };
}

/** Both payment totals for checkout UI (compare online vs COD). */
export function computeCheckoutPricingPair(lines: CartLineForPricing[]) {
  return {
    prepaid: computeCheckoutPricing(lines, "prepaid"),
    cod: computeCheckoutPricing(lines, "cod"),
  };
}

function roundInr(n: number): number {
  return Math.round(n * 100) / 100;
}
