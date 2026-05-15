import type { sendOrderTrackingEmail } from "@/lib/send-order-tracking-email";
import { userMessageForResendFailure } from "@/lib/format-resend-delivery-error";

type TrackingEmailFailure = Extract<
  Awaited<ReturnType<typeof sendOrderTrackingEmail>>,
  { ok: false }
>;

/** Order shipped / AWB update emails only — not newsletter. */
export function userMessageForTrackingEmailFailure(result: TrackingEmailFailure): string {
  if (result.reason === "no_recipient") {
    return "This order has no customer email on file.";
  }
  if (result.reason === "no_awb") {
    return "Enter a valid AWB and save before sending the tracking email.";
  }
  return userMessageForResendFailure(result);
}
