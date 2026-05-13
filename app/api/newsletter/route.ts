import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendNewsletterWelcomeEmail } from "@/lib/send-newsletter-emails";
import { getSiteBaseUrl } from "@/lib/site-url";

const bodySchema = z.object({
  email: z.string().email().max(254),
});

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

    if (sendWelcome) {
      const siteUrl = getSiteBaseUrl();
      const mailed = await sendNewsletterWelcomeEmail(email, siteUrl);
      if (!mailed.ok && process.env.NODE_ENV === "development") {
        console.warn("[newsletter] welcome email:", mailed);
      }
    }
  } catch (e) {
    console.error("[newsletter] subscribe", e);
    return NextResponse.json(
      { error: "Could not save subscription. Try again later." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
