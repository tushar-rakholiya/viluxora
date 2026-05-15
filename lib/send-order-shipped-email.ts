import type { Order } from "@prisma/client";
import { sendOrderTrackingEmail } from "@/lib/send-order-tracking-email";

/** @deprecated Use sendOrderTrackingEmail(order, "shipped") */
export async function sendOrderShippedEmail(order: Order) {
  return sendOrderTrackingEmail(order, "shipped");
}
