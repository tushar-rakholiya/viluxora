import type { Order } from "@prisma/client";
import { getResendApiKey, getResendFromForOtp } from "@/lib/resend-key";
import { getSiteBaseUrl } from "@/lib/site-url";
import { displayOrderId } from "@/lib/order-number";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function awbFromTrackingUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    const seg = u.pathname.split("/").filter(Boolean).pop();
    return seg || undefined;
  } catch {
    return undefined;
  }
}

export function hasShiprocketPayload(order: Order): boolean {
  return Boolean(
    (order.shiprocketOrderId && order.shiprocketOrderId.trim() !== "") ||
      (order.shippingId && order.shippingId.trim() !== "") ||
      (order.trackingUrl && order.trackingUrl.trim() !== "")
  );
}

/**
 * Short Vi.Luxora email with Shiprocket / tracking only (Resend).
 * Sent when the main confirmation did not already mark `shiprocketBookingEmailSentAt`.
 */
export async function sendShiprocketBookingNoticeEmail(
  order: Order
): Promise<{ ok: true } | { ok: false; reason: "missing_key" | "no_recipient" | "nothing_to_send" | "api_error"; detail?: string }> {
  if (!hasShiprocketPayload(order)) {
    return { ok: false, reason: "nothing_to_send" };
  }

  const to = order.email?.trim();
  if (!to) {
    return { ok: false, reason: "no_recipient" };
  }

  const key = getResendApiKey();
  const from = getResendFromForOtp();
  if (!key) {
    return { ok: false, reason: "missing_key" };
  }

  const awb = awbFromTrackingUrl(order.trackingUrl);
  const site = getSiteBaseUrl();
  const publicId = displayOrderId(order);
  const successUrl = `${site}/order-success?orderId=${encodeURIComponent(publicId)}`;

  const lines: string[] = [
    `Your Vi.Luxora order is booked for dispatch.`,
    ``,
    `Order reference: ${publicId}`,
  ];
  if (order.shiprocketOrderId) lines.push(`Shiprocket order ID: ${order.shiprocketOrderId}`);
  if (order.shippingId) lines.push(`Shipment ID: ${order.shippingId}`);
  if (awb) lines.push(`AWB: ${awb}`);
  if (order.trackingUrl) lines.push(`Track: ${order.trackingUrl}`);
  lines.push(``, `Order page: ${successUrl}`);

  const html = `
  <div style="font-family:system-ui,sans-serif;line-height:1.5;color:#3f3558;max-width:520px">
    <p>Hi,</p>
    <p>Your <strong>Vi.Luxora</strong> order is booked for dispatch with our shipping partner.</p>
    <p style="font-size:15px"><strong>Order reference:</strong> ${escapeHtml(publicId)}</p>
    <div style="margin:20px 0;padding:16px;background:#f7f4fb;border-radius:8px">
      ${order.shiprocketOrderId ? `<p style="margin:6px 0"><strong>Shiprocket order ID:</strong> ${escapeHtml(order.shiprocketOrderId)}</p>` : ""}
      ${order.shippingId ? `<p style="margin:6px 0"><strong>Shipment ID:</strong> ${escapeHtml(order.shippingId)}</p>` : ""}
      ${awb ? `<p style="margin:6px 0"><strong>AWB:</strong> ${escapeHtml(awb)}</p>` : ""}
      ${order.trackingUrl ? `<p style="margin:6px 0"><a href="${escapeHtml(order.trackingUrl)}" style="color:#6b3fa0">Track shipment</a></p>` : ""}
    </div>
    <p><a href="${escapeHtml(successUrl)}" style="color:#6b3fa0">View order</a></p>
    <p style="font-size:13px;color:#6b5b8c">Razorpay sends its own payment receipt; this message is from Vi.Luxora with courier details.</p>
  </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Your order is on the way — Vi.Luxora (#${publicId})`,
      html,
      text: lines.join("\n"),
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    return {
      ok: false,
      reason: "api_error",
      detail: `${res.status} ${body}`.slice(0, 500),
    };
  }
  return { ok: true };
}
