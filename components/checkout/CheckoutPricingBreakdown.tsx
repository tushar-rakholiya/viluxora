import { formatInr } from "@/lib/format";
import type { CheckoutPricing } from "@/lib/checkout-pricing";
import {
  COD_SURCHARGE_INR,
  PREPAID_ONLINE_DISCOUNT_INR,
  SECOND_ITEM_DISCOUNT_PERCENT,
} from "@/lib/checkout-pricing";

type Props = {
  pricing: CheckoutPricing;
  paymentMethod?: "prepaid" | "cod";
  compact?: boolean;
};

export function CheckoutPricingBreakdown({ pricing, paymentMethod = "prepaid", compact }: Props) {
  return (
    <div className={compact ? "space-y-2 text-sm" : "space-y-3 text-sm"}>
      <div className="flex justify-between text-[#3f3558]/85">
        <span>Subtotal</span>
        <span>{formatInr(pricing.subtotal)}</span>
      </div>
      {pricing.secondSetApplied && pricing.secondSetDiscount > 0 ? (
        <div className="flex justify-between text-emerald-700">
          <span>Buy 1 — {SECOND_ITEM_DISCOUNT_PERCENT}% off cheaper 2nd set</span>
          <span>−{formatInr(pricing.secondSetDiscount)}</span>
        </div>
      ) : pricing.unitCount === 1 ? (
        <p className="text-xs text-[#3f3558]/55">
          Add one more set for {SECOND_ITEM_DISCOUNT_PERCENT}% off the lower-priced item.
        </p>
      ) : null}
      {paymentMethod === "prepaid" && pricing.prepaidApplied ? (
        <div className="flex justify-between text-emerald-700">
          <span>Online payment (UPI / card)</span>
          <span>−{formatInr(pricing.prepaidDiscount)}</span>
        </div>
      ) : null}
      {paymentMethod === "cod" && pricing.codApplied ? (
        <div className="flex justify-between text-[#3f3558]/80">
          <span>COD handling</span>
          <span>+{formatInr(pricing.codSurcharge)}</span>
        </div>
      ) : null}
      {paymentMethod === "cod" ? (
        <p className="text-xs text-[#3f3558]/55">
          ₹{PREPAID_ONLINE_DISCOUNT_INR} online discount not available on COD. COD fee ₹
          {COD_SURCHARGE_INR}.
        </p>
      ) : null}
      <div
        className={`flex justify-between border-t border-black/10 pt-3 font-semibold text-[#3f3558] ${compact ? "text-base" : "text-lg"}`}
      >
        <span>Total</span>
        <span>{formatInr(pricing.total)}</span>
      </div>
    </div>
  );
}
