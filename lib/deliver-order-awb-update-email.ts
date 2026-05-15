import { prisma } from "@/lib/prisma";
import { sendOrderTrackingEmail } from "@/lib/send-order-tracking-email";

/**
 * Sends tracking email when admin updates AWB (always sends; not deduped).
 */
export async function deliverOrderAwbUpdateEmail(orderId: string): Promise<boolean> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order?.email?.trim() || !order.trackingUrl || order.orderStatus !== "Shipped") {
    return false;
  }

  const result = await sendOrderTrackingEmail(order, "awb_updated");
  if (!result.ok) {
    console.error("AWB update email failed:", orderId, result);
    return false;
  }
  return true;
}
