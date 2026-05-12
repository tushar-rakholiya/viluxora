import { unstable_noStore as noStore } from "next/cache";
import { prisma } from "@/lib/prisma";

export const LEGAL_PAGE_SLUGS = [
  "privacy-policy",
  "shipping-policy",
  "terms-and-service",
] as const;

export type LegalPageSlug = (typeof LEGAL_PAGE_SLUGS)[number];

/** Shown until an admin saves overrides in the database. */
export const LEGAL_PAGE_DEFAULTS: Record<
  LegalPageSlug,
  { title: string; content: string }
> = {
  "privacy-policy": {
    title: "Privacy Policy",
    content: [
      "Vi.Luxora (“we”, “us”, “our”) respects your privacy. This policy describes how we collect, use, and protect personal information when you visit our website or place an order.",
      "We may collect information you provide directly, such as your name, email address, phone number, delivery address, and payment-related details processed securely by our payment partners. We also collect technical information needed to run the site (for example device and browser type, and cookies where applicable).",
      "We use this information to fulfil orders, communicate with you about your purchase, improve our products and service, and comply with legal obligations. We do not sell your personal information.",
      "We may share limited data with trusted service providers (such as payment, shipping, or hosting partners) strictly as needed to operate the business. These parties are required to protect your information and use it only for the services they provide to us.",
      "We retain personal data only as long as necessary for the purposes above and as required by law. You may contact us to ask about your data or to request correction where applicable.",
      "This policy may be updated from time to time. Continued use of the site after changes means you accept the revised policy. Replace this text with your final legal copy through the Admin → Legal pages editor.",
    ].join("\n\n"),
  },
  "shipping-policy": {
    title: "Shipping Policy",
    content: [
      "Thank you for shopping with Vi.Luxora. This shipping policy explains how we deliver your orders within India.",
      "Orders are packed and handed over to our courier partners as soon as possible after payment confirmation. Delivery timelines depend on your pin code, courier service, and occasional factors such as holidays or weather.",
      "Standard delivery estimates are shown at checkout where available. Rural or remote areas may require additional time.",
      "You will receive tracking information by email or SMS when your order ships, when available from the carrier. Delays caused by the courier or force majeure are outside our control, but we will help you follow up where we can.",
      "Please ensure your delivery address and phone number are correct. If a package is returned due to an incomplete address or failed delivery attempts, we can assist with re-shipment according to our customer support process.",
      "Replace this section with your definitive shipping terms, fees, and any state-specific notes using the Admin → Legal pages editor.",
    ].join("\n\n"),
  },
  "terms-and-service": {
    title: "Terms And Service",
    content: [
      "These Terms and Conditions govern your use of the Vi.Luxora website and purchases made through it. By accessing the site or placing an order, you agree to these terms.",
      "Products, prices, and availability are subject to change without notice, except that the price and items confirmed at checkout apply to your completed order.",
      "We describe our products accurately, but colours and finishes may vary slightly due to screen settings and handcrafted items. If you receive a damaged or incorrect item, contact us promptly with your order details so we can help.",
      "Payment is processed through secure third-party providers. You are responsible for providing accurate billing and shipping information.",
      "Content on this site (including images, text, and branding) is owned by Vi.Luxora or its licensors and may not be copied or reused without permission.",
      "These terms are governed by the laws applicable in India. For disputes, courts at the appropriate jurisdiction shall have exclusive jurisdiction, unless a different requirement applies to your consumer rights.",
      "We may update these terms from time to time. Please review this page regularly. Replace this draft with your lawyer-approved terms in the Admin → Legal pages editor.",
    ].join("\n\n"),
  },
};

async function fetchLegalDoc(slug: LegalPageSlug) {
  const defaults = LEGAL_PAGE_DEFAULTS[slug];
  try {
    const row = await prisma.siteLegalPage.findUnique({ where: { slug } });
    if (row) {
      const content = (row.content ?? "").trim();
      const title = (row.title ?? "").trim() || defaults.title;
      return {
        slug,
        title,
        content: content.length > 0 ? content : defaults.content,
        updatedAt: row.updatedAt,
      };
    }
  } catch (e) {
    console.error("[viluxora] SiteLegalPage read failed:", slug, e);
  }
  return {
    slug,
    title: defaults.title,
    content: defaults.content,
    updatedAt: null as Date | null,
  };
}

/** Live storefront copy from DB — no unstable_cache here (PATCH revalidate can crash in Route Handlers). */
export async function resolveLegalPage(slug: LegalPageSlug) {
  noStore();
  return fetchLegalDoc(slug);
}

export async function listLegalPagesForAdmin() {
  const defaults = LEGAL_PAGE_DEFAULTS;
  let rows: Awaited<ReturnType<typeof prisma.siteLegalPage.findMany>> = [];
  try {
    rows = await prisma.siteLegalPage.findMany({ orderBy: { slug: "asc" } });
  } catch {
    rows = [];
  }
  return LEGAL_PAGE_SLUGS.map((slug) => {
    const row = rows.find((r) => r.slug === slug);
    const d = defaults[slug];
    return {
      slug,
      title: row?.title ?? d.title,
      content: row?.content ?? d.content,
      updatedAt: row?.updatedAt ?? null,
    };
  });
}
