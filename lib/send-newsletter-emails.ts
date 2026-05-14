import nodemailer from "nodemailer";
import { formatInr } from "@/lib/format";
import { getResendApiKey } from "@/lib/resend-key";

type SendResult = { ok: true } | { ok: false; reason: "missing_key" | "api_error"; detail?: string };

const DEFAULT_NEWSLETTER_FROM = "Vi.Luxora <onboarding@resend.dev>";

/** Prefer Resend when configured; otherwise Gmail/smtp (e.g. viluxora@gmail.com + app password). Never throws. */
async function deliverEmail(
  to: string,
  subject: string,
  html: string,
  text: string,
  opts?: { from?: string },
): Promise<SendResult> {
  try {
    const resendKey = getResendApiKey();
    if (resendKey) {
      const from =
        opts?.from?.trim() ||
        process.env.NEWSLETTER_EMAIL_FROM?.trim() ||
        DEFAULT_NEWSLETTER_FROM;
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
    // Do not use onboarding@resend.dev as SMTP From — only Resend API accepts that.
    const fromAddr =
      process.env.EMAIL_FROM?.trim() ||
      process.env.NEWSLETTER_EMAIL_FROM?.trim() ||
      (smtpUser ? `Vi.Luxora <${smtpUser}>` : "");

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

/** Welcome email for Vi.Luxora newsletter sign-ups (Resend: defaults to onboarding@resend.dev). */
export async function sendNewsletterWelcomeEmail(to: string, siteUrl: string): Promise<SendResult> {
  const subject = "Welcome to the Vi.Luxora newsletter";
  const html = `
<div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.65;color:#111;max-width:520px">
  <p>Hello,</p>
  <p>Thanks for subscribing to our newsletter.</p>
  <p>You&apos;re now part of our Nail Art community and will receive updates on:</p>
  <ul style="margin:16px 0;padding-left:20px">
    <li>New launches</li>
    <li>Exclusive offers</li>
    <li>Beauty tips &amp; nail inspiration</li>
  </ul>
  <p>We can&apos;t wait to share our latest collections with you.</p>
  <p style="margin-top:28px">Best regards,<br/>Viluxora</p>
  <p style="margin-top:24px;font-size:13px;color:#666"><a href="${escapeAttr(siteUrl)}" style="color:#FF3E6C">${escapeAttr(siteUrl)}</a></p>
</div>`;

  const text = [
    "Hello,",
    "",
    "Thanks for subscribing to our newsletter.",
    "",
    "You're now part of our Nail Art community and will receive updates on:",
    "• New launches",
    "• Exclusive offers",
    "• Beauty tips & nail inspiration",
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
  const shopUrl = `${siteUrl}/shop`;
  const subject = "New products in our Nail Art collection — Vi.Luxora";
  const html = `
<div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.65;color:#111;max-width:520px">
  <p>Hello,</p>
  <p><strong>Exciting news!</strong> We&apos;ve just added new products to our Nail Art collection.</p>
  <p>Discover our latest arrivals, including fresh nail designs, trending shades, and must-have beauty essentials curated just for you.</p>
  <p style="margin-top:16px;font-weight:600">Why check it out?</p>
  <ul style="margin:12px 0;padding-left:20px">
    <li>New premium nail art products</li>
    <li>Trending colors &amp; designs</li>
    <li>Limited stock on selected items</li>
    <li>Special offers available for subscribers</li>
  </ul>
  <p style="margin-top:16px;padding:14px 16px;border-radius:14px;background:#FFF3F8;border:1px solid #FFD6E8">
    <span style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#7c6aa0">Latest drop</span><br/>
    <span style="font-size:18px;font-weight:700;color:#FF3E6C">${escapeHtml(product.name)}</span><br/>
    <span style="font-size:15px;color:#3f3558">${escapeHtml(formatInr(product.price))}</span>
  </p>
  <p style="margin-top:22px">Shop now and upgrade your nail game with our newest collection.</p>
  <p style="margin-top:20px">
    <a href="${escapeAttr(url)}" style="display:inline-block;background:#FF3E6C;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;margin-right:8px">Shop this product</a>
    <a href="${escapeAttr(shopUrl)}" style="display:inline-block;border:2px solid #FF3E6C;color:#FF3E6C;text-decoration:none;padding:10px 20px;border-radius:999px;font-weight:600">Browse all</a>
  </p>
  <p style="margin-top:24px">Thank you for being part of our community.</p>
  <p style="margin-top:20px">Best regards,<br/>Viluxora💖</p>
  <p style="margin-top:20px;font-size:12px;color:#888">You&apos;re receiving this because you subscribed to Vi.Luxora updates.</p>
  <p style="margin-top:8px;font-size:13px;color:#666"><a href="${escapeAttr(siteUrl)}" style="color:#FF3E6C">${escapeAttr(siteUrl)}</a></p>
</div>`;

  const text = [
    "Hello,",
    "",
    "Exciting news! We've just added new products to our Nail Art collection.",
    "",
    "Discover our latest arrivals, including fresh nail designs, trending shades, and must-have beauty essentials curated just for you.",
    "",
    "Why check it out?",
    "• New premium nail art products",
    "• Trending colors & designs",
    "• Limited stock on selected items",
    "• Special offers available for subscribers",
    "",
    "Latest drop:",
    `${product.name} — ${formatInr(product.price)}`,
    url,
    "",
    "Shop now and upgrade your nail game with our newest collection.",
    "",
    "Shop this product: " + url,
    "Browse all: " + shopUrl,
    "",
    "Thank you for being part of our community.",
    "",
    "Best regards,",
    "Viluxora",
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
