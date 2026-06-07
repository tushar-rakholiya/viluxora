import type { Order, OrderItem } from "@prisma/client";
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

export type OrderWithItems = Order & { items: OrderItem[] };

/**
 * Order paid confirmation (Resend), same API as account OTP mail.
 */
export async function sendOrderPaidConfirmationEmail(
  order: OrderWithItems
): Promise<{ ok: true } | { ok: false; reason: "missing_key" | "no_recipient" | "api_error"; detail?: string }> {
  const to = order.email?.trim();
  if (!to) {
    return { ok: false, reason: "no_recipient" };
  }

  const key = getResendApiKey();
  const from = getResendFromForOtp();
  if (!key) {
    return { ok: false, reason: "missing_key" };
  }

  const addr = order.shippingAddress as {
    fullName?: string;
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
    phone?: string;
  };

  const awb = awbFromTrackingUrl(order.trackingUrl);
  const site = getSiteBaseUrl();
  const publicId = displayOrderId(order);
  const successUrl = `${site}/order-success?orderId=${encodeURIComponent(publicId)}`;
  const trackPageUrl = `${site}/track-order?orderId=${encodeURIComponent(publicId)}`;

  const isCod = order.paymentStatus === "COD";
  const paidLine = isCod
    ? "Thank you for your order at Vi.Luxora. Your cash on delivery order is confirmed."
    : "Thank you for your order at Vi.Luxora. Payment is confirmed.";

  const rowsHtml = order.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${escapeHtml(i.name)}</td>` +
        `<td style="padding:8px 0;border-bottom:1px solid #eee;text-align:center">${i.quantity}</td>` +
        `<td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">₹${(i.price * i.quantity).toFixed(2)}</td></tr>`
    )
    .join("");

  const shipBlock =
    awb || order.trackingUrl || order.shiprocketOrderId || order.shippingId
      ? `<div style="margin:20px 0;padding:16px;background:#f7f4fb;border-radius:8px">
          <p style="margin:0 0 8px;font-weight:600">Shipping</p>
          ${awb ? `<p style="margin:4px 0">AWB: <strong>${escapeHtml(awb)}</strong></p>` : ""}
          ${order.trackingUrl ? `<p style="margin:4px 0"><a href="${escapeHtml(order.trackingUrl)}" style="color:#6b3fa0">Track shipment</a></p>` : ""}
          ${order.shiprocketOrderId ? `<p style="margin:4px 0;font-size:13px;color:#555">Shiprocket order: ${escapeHtml(order.shiprocketOrderId)}</p>` : ""}
          ${order.shippingId ? `<p style="margin:4px 0;font-size:13px;color:#555">Shipment ID: ${escapeHtml(order.shippingId)}</p>` : ""}
        </div>`
      : `<p style="font-size:14px;color:#6b5b8c">We will send tracking details here once your parcel is booked with the courier.</p>`;

  const html = `
  <div style="font-family:system-ui,sans-serif;line-height:1.5;color:#3f3558;max-width:520px">
    <p>Hi${addr.fullName ? ` ${escapeHtml(addr.fullName.split(" ")[0] || addr.fullName)}` : ""},</p>
    <p>${paidLine}</p>
    <p style="font-size:15px"><strong>Order number:</strong> ${escapeHtml(publicId)}</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px">
      <thead><tr>
        <th style="text-align:left;padding:8px 0;border-bottom:2px solid #6b3fa0">Item</th>
        <th style="text-align:center;padding:8px 0;border-bottom:2px solid #6b3fa0">Qty</th>
        <th style="text-align:right;padding:8px 0;border-bottom:2px solid #6b3fa0">Subtotal</th>
      </tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <p style="font-size:16px"><strong>Total: ₹${order.totalAmount.toFixed(2)}</strong></p>
    ${shipBlock}
    <div style="margin:20px 0;font-size:14px">
      <p style="margin:0 0 6px;font-weight:600">Deliver to</p>
      <p style="margin:0">${escapeHtml(addr.fullName || "—")}</p>
      <p style="margin:0">${escapeHtml([addr.addressLine1, addr.addressLine2].filter(Boolean).join(", "))}</p>
      <p style="margin:0">${escapeHtml([addr.city, addr.state, addr.pincode].filter(Boolean).join(", "))}</p>
      <p style="margin:0">${escapeHtml(addr.country || "")}</p>
      ${addr.phone ? `<p style="margin:8px 0 0">Phone: ${escapeHtml(addr.phone)}</p>` : ""}
    </div>
    ${order.razorpayPaymentId ? `<p style="font-size:12px;color:#888">Payment ref: ${escapeHtml(order.razorpayPaymentId)}</p>` : ""}
    <p style="margin-top:24px"><a href="${escapeHtml(trackPageUrl)}" style="color:#6b3fa0">Track your order</a> · <a href="${escapeHtml(successUrl)}" style="color:#6b3fa0">Order confirmation</a></p>
  </div>`;

  const lines: string[] = [
    paidLine,
    ``,
    `Order number: ${publicId}`,
    ``,
    ...order.items.map(
      (i) => `- ${i.name} x${i.quantity}  ₹${(i.price * i.quantity).toFixed(2)}`
    ),
    ``,
    `Total: ₹${order.totalAmount.toFixed(2)}`,
    ``,
  ];
  if (awb) lines.push(`AWB: ${awb}`);
  if (order.trackingUrl) lines.push(`Track: ${order.trackingUrl}`);
  if (order.shiprocketOrderId) lines.push(`Shiprocket order: ${order.shiprocketOrderId}`);
  if (order.shippingId) lines.push(`Shipment ID: ${order.shippingId}`);
  if (!awb && !order.trackingUrl) {
    lines.push(`Tracking will be emailed once the courier booking is complete.`);
  }
  lines.push(``, `Deliver to:`, addr.fullName || "—");
  if (addr.addressLine1) lines.push(addr.addressLine1 + (addr.addressLine2 ? `, ${addr.addressLine2}` : ""));
  lines.push([addr.city, addr.state, addr.pincode].filter(Boolean).join(", "));
  if (addr.country) lines.push(addr.country);
  if (addr.phone) lines.push(`Phone: ${addr.phone}`);
  if (order.razorpayPaymentId) lines.push(``, `Payment ref: ${order.razorpayPaymentId}`);
  lines.push(``, `Track order: ${trackPageUrl}`, `View confirmation: ${successUrl}`);

  const text = [`Hi${addr.fullName ? ` ${addr.fullName.split(" ")[0] || addr.fullName}` : ""},`, "", ...lines].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Order confirmed — Vi.Luxora (#${publicId})`,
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
