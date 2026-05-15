import { prisma } from "@/lib/prisma";
import { sendOrderTrackingEmail } from "@/lib/send-order-tracking-email";
import { userMessageForTrackingEmailFailure } from "@/lib/format-tracking-email-error";
import type { OrderEmailDeliveryResult } from "@/lib/deliver-order-awb-update-email";

/**
 * Sends “your order has shipped” email at most once per order (admin AWB flow).
 */
export async function deliverOrderShippedEmailOnce(
  orderId: string
): Promise<OrderEmailDeliveryResult> {
  const existing = await prisma.order.findUnique({ where: { id: orderId } });
  if (existing?.shippedEmailSentAt) {
    return { ok: true };
  }

  const claimed = await prisma.order.updateMany({
    where: {
      id: orderId,
      orderStatus: "Shipped",
      paymentStatus: "Paid",
      shippedEmailSentAt: null,
      email: { not: null },
      trackingUrl: { not: null },
    },
    data: { shippedEmailSentAt: new Date() },
  });
  if (claimed.count === 0) {
    return { ok: false, message: "Could not send shipped email (order not eligible or already sent)." };
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order?.email?.trim() || !order.trackingUrl) {
    await prisma.order.update({
      where: { id: orderId },
      data: { shippedEmailSentAt: null },
    });
    return { ok: false, message: "This order has no customer email or tracking URL." };
  }

  const result = await sendOrderTrackingEmail(order, "shipped");
  if (!result.ok) {
    await prisma.order.update({
      where: { id: orderId },
      data: { shippedEmailSentAt: null },
    });
    console.error("Order shipped email failed:", orderId, result);
    return { ok: false, message: userMessageForTrackingEmailFailure(result) };
  }
  return { ok: true };
}
