import Razorpay from "razorpay";

/** Server-only helper. `RAZORPAY_KEY_SECRET` must never leave the server; `RAZORPAY_KEY_ID` is publishable (Razorpay Checkout expects it client-side). */
export function getRazorpay(): Razorpay {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    throw new Error("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set");
  }
  return new Razorpay({ key_id, key_secret });
}
