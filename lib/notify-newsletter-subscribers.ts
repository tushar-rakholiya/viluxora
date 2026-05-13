import { prisma } from "@/lib/prisma";
import { sendNewProductAnnouncementEmail } from "@/lib/send-newsletter-emails";
import { getSiteBaseUrl } from "@/lib/site-url";

/** Sends one announcement email per active subscriber (sequential to reduce burst rate). */
export async function notifyNewsletterSubscribersOfNewProduct(product: {
  name: string;
  slug: string;
  price: number;
}) {
  const siteUrl = getSiteBaseUrl();
  let emails: string[];
  try {
    emails = (
      await prisma.newsletterSubscriber.findMany({
        where: { active: true },
        select: { email: true },
      })
    ).map((r) => r.email);
  } catch (e) {
    console.error("[newsletter] could not load subscribers", e);
    return;
  }

  for (const to of emails) {
    const result = await sendNewProductAnnouncementEmail(to, product, siteUrl);
    if (!result.ok && process.env.NODE_ENV === "development") {
      console.warn("[newsletter] product notify failed", to, result);
    }
  }
}
