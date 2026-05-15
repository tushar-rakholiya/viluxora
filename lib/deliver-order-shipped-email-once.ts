import { prisma } from "@/lib/prisma";
import { sendOrderTrackingEmail } from "@/lib/send-order-tracking-email";

/**
 * Sends “your order has shipped” email at most once per order (admin AWB flow).
 */
export async function deliverOrderShippedEmailOnce(orderId: string): Promise<void> {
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
  if (claimed.count === 0) return;

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order?.email?.trim() || !order.trackingUrl) {
    await prisma.order.update({
      where: { id: orderId },
      data: { shippedEmailSentAt: null },
    });
    return;
  }

  const result = await sendOrderTrackingEmail(order, "shipped");
  if (!result.ok) {
    await prisma.order.update({
      where: { id: orderId },
      data: { shippedEmailSentAt: null },
    });
    if (result.reason !== "no_recipient" && result.reason !== "no_awb") {
      console.error("Order shipped email failed:", orderId, result);
    }
  }
}
