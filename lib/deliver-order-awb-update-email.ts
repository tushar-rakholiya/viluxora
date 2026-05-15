import { prisma } from "@/lib/prisma";
import { sendOrderTrackingEmail } from "@/lib/send-order-tracking-email";
import { userMessageForTrackingEmailFailure } from "@/lib/format-tracking-email-error";

export type OrderEmailDeliveryResult =
  | { ok: true }
  | { ok: false; message: string };

/**
 * Sends tracking email when admin updates AWB (awaits Resend; not deduped).
 */
export async function deliverOrderAwbUpdateEmail(
  orderId: string
): Promise<OrderEmailDeliveryResult> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order?.email?.trim()) {
    return { ok: false, message: "This order has no customer email on file." };
  }
  if (!order.trackingUrl) {
    return { ok: false, message: "Save an AWB first." };
  }
  if (order.orderStatus !== "Shipped") {
    return { ok: false, message: "Order must be marked Shipped before sending tracking email." };
  }

  const result = await sendOrderTrackingEmail(order, "awb_updated");
  if (!result.ok) {
    console.error("AWB update email failed:", orderId, result);
    return { ok: false, message: userMessageForTrackingEmailFailure(result) };
  }
  return { ok: true };
}
