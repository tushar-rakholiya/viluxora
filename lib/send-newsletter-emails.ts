/**
 * Newsletter emails only (footer signup).
 * Order / AWB tracking emails live in send-order-tracking-email.ts — do not merge.
 */
import nodemailer from "nodemailer";
import { formatInr } from "@/lib/format";
import { getResendApiKey, getResendFromForOtp } from "@/lib/resend-key";
import type { NewsletterShopProduct } from "@/lib/newsletter-shop-products";

type SendResult = { ok: true } | { ok: false; reason: "missing_key" | "api_error"; detail?: string };

const DEFAULT_NEWSLETTER_FROM = "Vi.Luxora <onboarding@resend.dev>";

/** Prefer Resend when configured; otherwise Gmail/smtp. Never throws. */
async function deliverEmail(
  to: string,
  subject: string,
  html: string,
  text: string,
  opts?: { from?: string }
): Promise<SendResult> {
  try {
    const resendKey = getResendApiKey();
    if (resendKey) {
      const from =
        opts?.from?.trim() ||
        process.env.NEWSLETTER_EMAIL_FROM?.trim() ||
        getResendFromForOtp(DEFAULT_NEWSLETTER_FROM);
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
    await transporter.sendMail({ from: fromAddr, to, subject, text, html });
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, reason: "api_error", detail: msg.slice(0, 400) };
  }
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

function buildShopProductsEmailHtml(products: NewsletterShopProduct[], siteUrl: string): string {
  if (products.length === 0) return "";

  const base = siteUrl.replace(/\/+$/, "");
  const shopUrl = `${base}/shop`;

  let tableRows = "";
  for (let i = 0; i < products.length; i += 2) {
    const a = products[i];
    const b = products[i + 1];
    const cell = (p: NewsletterShopProduct) => {
      const url = `${base}/product/${encodeURIComponent(p.slug)}`;
      const imgBlockClean = p.imageUrl
        ? `<img src="${escapeAttr(p.imageUrl)}" alt="" width="140" height="140" style="display:block;width:140px;height:140px;object-fit:cover;border-radius:12px;margin:0 auto 10px" />`
        : `<div style="width:140px;height:140px;margin:0 auto 10px;border-radius:12px;background:#FFF3F8"></div>`;
      return `<td style="width:50%;padding:10px;vertical-align:top;text-align:center">
        <a href="${escapeAttr(url)}" style="text-decoration:none;color:#111">
          ${imgBlockClean}
          <p style="margin:0;font-size:14px;font-weight:600;color:#3f3558;line-height:1.35">${escapeHtml(p.name)}</p>
          <p style="margin:6px 0 0;font-size:13px;color:#FF3E6C;font-weight:700">${escapeHtml(formatInr(p.price))}</p>
        </a>
      </td>`;
    };
    tableRows += `<tr>${cell(a)}${b ? cell(b) : '<td style="width:50%"></td>'}</tr>`;
  }

  return `
  <p style="margin:28px 0 12px;font-size:15px;font-weight:600;color:#3f3558">Shop our collection</p>
  <p style="margin:0 0 16px;font-size:14px;color:#5b5470">Favourites from the Vi.Luxora shop — tap to view and order.</p>
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:520px;border-collapse:collapse">
    ${tableRows}
  </table>
  <p style="margin:24px 0 0;text-align:center">
    <a href="${escapeAttr(shopUrl)}" style="display:inline-block;background:#FF3E6C;color:#fff;text-decoration:none;padding:14px 28px;border-radius:999px;font-weight:600;font-size:14px">Browse all products</a>
  </p>`;
}

function buildShopProductsEmailText(products: NewsletterShopProduct[], siteUrl: string): string[] {
  if (products.length === 0) return [];
  const base = siteUrl.replace(/\/+$/, "");
  const lines = ["", "Shop our collection:", ""];
  for (const p of products) {
    lines.push(`${p.name} — ${formatInr(p.price)}`);
    lines.push(`${base}/product/${p.slug}`);
    lines.push("");
  }
  lines.push(`Browse all: ${base}/shop`);
  return lines;
}

/** Welcome email with shop catalogue highlights (Resend API / SMTP). */
export async function sendNewsletterWelcomeEmail(
  to: string,
  siteUrl: string,
  products: NewsletterShopProduct[] = []
): Promise<SendResult> {
  const subject = "Welcome to Vi.Luxora — explore our nail collection";
  const productsHtml = buildShopProductsEmailHtml(products, siteUrl);

  const html = `
<div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.65;color:#111;max-width:560px">
  <p>Hi,</p>
  <p>Thanks for joining the Vi.Luxora list. Your order updates, new drops, and offers will land here first.</p>
  <p>You&apos;re part of our nail-art community — we&apos;ll share launches, exclusives, and inspiration made for you.</p>
  ${productsHtml}
  <p style="margin-top:32px">With love,<br/><strong>Team Vi.Luxora</strong></p>
  <p style="margin-top:20px;font-size:13px;color:#888"><a href="${escapeAttr(siteUrl)}" style="color:#FF3E6C">${escapeAttr(siteUrl)}</a></p>
</div>`;

  const text = [
    "Hi,",
    "",
    "Thanks for joining the Vi.Luxora list.",
    "",
    "You're part of our nail-art community.",
    ...buildShopProductsEmailText(products, siteUrl),
    "",
    "With love,",
    "Team Vi.Luxora",
    "",
    siteUrl,
  ].join("\n");

  return deliverEmail(to, subject, html, text);
}

export async function sendNewProductAnnouncementEmail(
  to: string,
  product: { name: string; slug: string; price: number },
  siteUrl: string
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
  <p style="margin-top:20px">Best regards,<br/>Viluxora</p>
  <p style="margin-top:20px;font-size:12px;color:#888">You&apos;re receiving this because you subscribed to Vi.Luxora updates.</p>
  <p style="margin-top:8px;font-size:13px;color:#666"><a href="${escapeAttr(siteUrl)}" style="color:#FF3E6C">${escapeAttr(siteUrl)}</a></p>
</div>`;

  const text = [
    "Hello,",
    "",
    "Exciting news! We've just added new products to our Nail Art collection.",
    "",
    "Latest drop:",
    `${product.name} — ${formatInr(product.price)}`,
    url,
    "",
    "Shop this product: " + url,
    "Browse all: " + shopUrl,
    "",
    "Best regards,",
    "Viluxora",
    "",
    siteUrl,
  ].join("\n");

  return deliverEmail(to, subject, html, text);
}
