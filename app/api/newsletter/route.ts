import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendNewsletterWelcomeEmail } from "@/lib/send-newsletter-emails";
import { getNewsletterShopProducts } from "@/lib/newsletter-shop-products";
import { getSiteBaseUrl } from "@/lib/site-url";
import { userMessageForResendFailure } from "@/lib/format-resend-delivery-error";

const bodySchema = z.object({
  email: z.string().email().max(254),
});

export const maxDuration = 30;

/**
 * Newsletter signup — separate from order/AWB emails.
 * Sends: welcome + shop collections (sendNewsletterWelcomeEmail).
 */
export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();

  try {
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email },
      select: { active: true },
    });

    const sendWelcome = !existing || existing.active === false;

    await prisma.newsletterSubscriber.upsert({
      where: { email },
      create: { email, active: true },
      update: { active: true },
    });

    let emailSent = false;
    let emailWarning: string | undefined;

    if (sendWelcome) {
      const siteUrl = getSiteBaseUrl();
      const products = await getNewsletterShopProducts();
      const mailed = await sendNewsletterWelcomeEmail(email, siteUrl, products);
      if (mailed.ok) {
        emailSent = true;
      } else {
        emailWarning = userMessageForResendFailure(mailed);
        console.error("[newsletter] welcome email failed", { email, mailed });
      }
    }

    return NextResponse.json({
      ok: true,
      emailSent,
      emailWarning,
      alreadySubscribed: !sendWelcome,
    });
  } catch (e) {
    console.error("[newsletter] subscribe", e);
    let message = "Could not save subscription. Try again later.";
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2021" || e.code === "P2003") {
        message =
          "The live site database does not have the newsletter table yet. On your PC, set DATABASE_URL to the same value as in Vercel (Production), then run: npx prisma db push";
      }
    } else if (e instanceof Error) {
      const m = e.message.toLowerCase();
      if (m.includes("newsletter") && (m.includes("doesn't exist") || m.includes("does not exist"))) {
        message =
          "Newsletter table missing on the server database. Use Vercel’s DATABASE_URL locally and run: npx prisma db push";
      }
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
