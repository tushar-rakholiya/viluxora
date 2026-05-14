import { prisma } from "@/lib/prisma";
import {
  hasShiprocketPayload,
  sendShiprocketBookingNoticeEmail,
} from "@/lib/send-shiprocket-booking-email";

/**
 * Sends a Shiprocket / tracking-only email at most once per order (Resend).
 * Skipped if the main order confirmation already set `shiprocketBookingEmailSentAt`.
 */
export async function deliverShiprocketBookingEmailOnce(orderId: string): Promise<void> {
  const claimed = await prisma.order.updateMany({
    where: {
      id: orderId,
      paymentStatus: "Paid",
      shiprocketBookingEmailSentAt: null,
      email: { not: null },
      OR: [
        { shiprocketOrderId: { not: null } },
        { shippingId: { not: null } },
        { trackingUrl: { not: null } },
      ],
    },
    data: { shiprocketBookingEmailSentAt: new Date() },
  });
  if (claimed.count === 0) return;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });
  if (!order?.email?.trim()) {
    await prisma.order.update({
      where: { id: orderId },
      data: { shiprocketBookingEmailSentAt: null },
    });
    return;
  }

  if (!hasShiprocketPayload(order)) {
    await prisma.order.update({
      where: { id: orderId },
      data: { shiprocketBookingEmailSentAt: null },
    });
    return;
  }

  const result = await sendShiprocketBookingNoticeEmail(order);
  if (!result.ok) {
    await prisma.order.update({
      where: { id: orderId },
      data: { shiprocketBookingEmailSentAt: null },
    });
    if (result.reason !== "nothing_to_send") {
      console.error("Shiprocket booking email failed:", orderId, result);
    }
  }
}
