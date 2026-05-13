import nodemailer from "nodemailer";
import { formatInr } from "@/lib/format";

type SendResult = { ok: true } | { ok: false; reason: "missing_key" | "api_error"; detail?: string };

/** Prefer Resend when configured; otherwise Gmail/smtp (e.g. viluxora@gmail.com + app password). Never throws. */
async function deliverEmail(to: string, subject: string, html: string, text: string): Promise<SendResult> {
  try {
    const resendKey = process.env.RESEND_API_KEY?.trim();
    if (resendKey) {
      const from =
        process.env.EMAIL_FROM?.trim() ||
        process.env.RESEND_FROM?.trim() ||
        "Vi.Luxora <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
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
        const detail = await res.text().catch(() => "");
        return { ok: false, reason: "api_error", detail: detail.slice(0, 400) };
      }
      return { ok: true };
    }

    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
    const smtpPort = Number(process.env.SMTP_PORT || "465");
    const fromAddr =
      process.env.EMAIL_FROM?.trim() || (smtpUser ? `Vi.Luxora <${smtpUser}>` : "");

    if (!smtpUser || !smtpPass || !fromAddr) {
      return { ok: false, reason: "missing_key" };
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });
    await transporter.sendMail({
      from: fromAddr,
      to,
      subject,
      text,
      html,
    });
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, reason: "api_error", detail: msg.slice(0, 400) };
  }
}

/** Welcome copy requested for Vi.Luxora newsletter sign-ups. */
export async function sendNewsletterWelcomeEmail(to: string, siteUrl: string): Promise<SendResult> {
  const subject = "Welcome to Vi.Luxora — you’re on the list";
  const html = `
<div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#111;max-width:520px">
  <p>Hello,</p>
  <p>Thanks for subscribing to our newsletter.</p>
  <p>You’re now part of our Nail Art community and will receive updates on:</p>
  <ul style="margin:16px 0;padding-left:20px">
    <li>New launches</li>
    <li>Exclusive offers</li>
    <li>Beauty tips &amp; nail inspiration</li>
  </ul>
  <p>We can’t wait to share our latest collections with you.</p>
  <p style="margin-top:28px">Best regards,<br/><strong>Viluxora</strong></p>
  <p style="margin-top:24px;font-size:13px;color:#666"><a href="${escapeAttr(siteUrl)}" style="color:#FF3E6C">${escapeAttr(siteUrl)}</a></p>
</div>`;

  const text = [
    "Hello,",
    "",
    "Thanks for subscribing to our newsletter.",
    "",
    "You're now part of our Nail Art community and will receive updates on:",
    "- New launches",
    "- Exclusive offers",
    "- Beauty tips & nail inspiration",
    "",
    "We can't wait to share our latest collections with you.",
    "",
    "Best regards,",
    "Viluxora",
    "",
    siteUrl,
  ].join("\n");

  return deliverEmail(to, subject, html, text);
}

export async function sendNewProductAnnouncementEmail(
  to: string,
  product: { name: string; slug: string; price: number },
  siteUrl: string,
): Promise<SendResult> {
  const url = `${siteUrl}/product/${encodeURIComponent(product.slug)}`;
  const subject = `New at Vi.Luxora — ${product.name}`;
  const html = `
<div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#111;max-width:520px">
  <p>Hello,</p>
  <p>We just added something new you might love:</p>
  <p style="font-size:18px;font-weight:700;color:#FF3E6C;margin:16px 0">${escapeHtml(product.name)}</p>
  <p style="font-size:16px">${escapeHtml(formatInr(product.price))}</p>
  <p style="margin-top:20px"><a href="${escapeAttr(url)}" style="display:inline-block;background:#FF3E6C;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600">View product</a></p>
  <p style="margin-top:28px;font-size:13px;color:#666"><a href="${escapeAttr(siteUrl)}" style="color:#FF3E6C">${escapeAttr(siteUrl)}</a></p>
  <p style="margin-top:16px;font-size:12px;color:#888">You’re receiving this because you subscribed to Vi.Luxora updates.</p>
</div>`;

  const text = [
    "Hello,",
    "",
    "We just added something new:",
    "",
    `${product.name} — ${formatInr(product.price)}`,
    url,
    "",
    siteUrl,
  ].join("\n");

  return deliverEmail(to, subject, html, text);
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(s: string) {
  return escapeHtml(s).replace(/'/g, "&#39;");
}
