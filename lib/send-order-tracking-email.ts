/**
 * Order emails only (admin Shipped + AWB update).
 * Newsletter welcome emails live in send-newsletter-emails.ts — do not merge.
 */
import type { Order } from "@prisma/client";
import { getResendApiKey, getResendFromForOtp } from "@/lib/resend-key";
import { getSiteBaseUrl } from "@/lib/site-url";
import { awbFromTrackingUrl } from "@/lib/awb-from-tracking-url";
import { displayOrderId } from "@/lib/order-number";

export type OrderTrackingEmailVariant = "shipped" | "awb_updated";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Customer email with AWB, Shiprocket link, and viluxora track-order page.
 */
export async function sendOrderTrackingEmail(
  order: Order,
  variant: OrderTrackingEmailVariant
): Promise<{ ok: true } | { ok: false; reason: "missing_key" | "no_recipient" | "no_awb" | "api_error"; detail?: string }> {
  const to = order.email?.trim();
  if (!to) return { ok: false, reason: "no_recipient" };

  const awb = awbFromTrackingUrl(order.trackingUrl);
  if (!awb && !order.trackingUrl) return { ok: false, reason: "no_awb" };

  const key = getResendApiKey();
  const from = getResendFromForOtp();
  if (!key) return { ok: false, reason: "missing_key" };

  const site = getSiteBaseUrl();
  const publicId = displayOrderId(order);
  const trackOnSite = `${site}/track-order?orderId=${encodeURIComponent(publicId)}${awb ? `&awb=${encodeURIComponent(awb)}` : ""}`;
  const shiprocketTrack = order.trackingUrl ?? (awb ? `https://shiprocket.co/tracking/${awb}` : undefined);

  const isUpdate = variant === "awb_updated";
  const intro = isUpdate
    ? "Your <strong>Vi.Luxora</strong> order tracking has been updated. Use the AWB below to follow your parcel."
    : "Great news — your <strong>Vi.Luxora</strong> order has been shipped and is on its way.";

  const subject = isUpdate
    ? `Tracking update — Vi.Luxora${awb ? ` (AWB ${awb})` : ""}`
    : `Your order has shipped — Vi.Luxora${awb ? ` (AWB ${awb})` : ""}`;

  const html = `<div style="font-family:system-ui,sans-serif;line-height:1.65;color:#3f3558;max-width:520px">
      <p>Hi,</p>
      <p>${intro}</p>
      <p style="font-size:15px"><strong>Order number:</strong> ${escapeHtml(publicId)}</p>
      <div style="margin:20px 0;padding:16px;background:#f7f4fb;border-radius:8px">
        ${awb ? `<p style="margin:6px 0"><strong>AWB:</strong> <span style="font-family:monospace">${escapeHtml(awb)}</span></p>` : ""}
        ${shiprocketTrack ? `<p style="margin:6px 0"><a href="${escapeHtml(shiprocketTrack)}" style="color:#6b3fa0">Track on Shiprocket</a></p>` : ""}
      </div>
      <p style="margin-top:24px">
        <a href="${escapeHtml(trackOnSite)}" style="display:inline-block;background:#FF3E6C;color:#fff;text-decoration:none;padding:14px 28px;border-radius:999px;font-weight:600">Track on viluxora.in</a>
      </p>
      <p style="margin-top:20px;font-size:13px;color:#6b5b8c">On our track page, enter your order ID and email${awb ? ` or AWB <strong>${escapeHtml(awb)}</strong>` : ""} for live courier updates.</p>
      <p style="margin-top:28px">Thank you for shopping with us.<br/><strong>Team Vi.Luxora</strong></p>
    </div>`;

  const textIntro = isUpdate
    ? "Your Vi.Luxora order tracking has been updated."
    : "Your Vi.Luxora order has been shipped.";

  const text = [
    "Hi,",
    "",
    textIntro,
    "",
    `Order number: ${publicId}`,
    awb ? `AWB: ${awb}` : "",
    shiprocketTrack ? `Shiprocket track: ${shiprocketTrack}` : "",
    "",
    `Track on our website: ${trackOnSite}`,
    "",
    "Team Vi.Luxora",
  ]
    .filter(Boolean)
    .join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      html,
      text,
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
