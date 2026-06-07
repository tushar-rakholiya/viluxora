import { prisma } from "@/lib/prisma";
import { sendOrderPaidConfirmationEmail } from "@/lib/send-order-confirmation-email";
import { hasShiprocketPayload } from "@/lib/send-shiprocket-booking-email";

/**
 * Sends the paid-order Resend email at most once per order (checkout verify vs Razorpay webhook).
 */
export async function deliverOrderConfirmationEmailOnce(orderId: string): Promise<void> {
  const claimed = await prisma.order.updateMany({
    where: {
      id: orderId,
      confirmationEmailSentAt: null,
      paymentStatus: { in: ["Paid", "COD"] },
    },
    data: { confirmationEmailSentAt: new Date() },
  });
  if (claimed.count === 0) return;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order?.email?.trim()) {
    await prisma.order.update({
      where: { id: orderId },
      data: { confirmationEmailSentAt: null },
    });
    return;
  }

  const result = await sendOrderPaidConfirmationEmail(order);
  if (!result.ok) {
    await prisma.order.update({
      where: { id: orderId },
      data: { confirmationEmailSentAt: null },
    });
    console.error("Order confirmation email failed:", orderId, result);
    return;
  }

  if (hasShiprocketPayload(order)) {
    await prisma.order.update({
      where: { id: orderId },
      data: { shiprocketBookingEmailSentAt: new Date() },
    });
  }
}
