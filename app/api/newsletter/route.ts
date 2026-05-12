import { NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  email: z.string().email().max(254),
});

/** Stub: wire to Mailchimp / Resend / DB when ready */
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
  if (process.env.NODE_ENV === "development") {
    console.info("[newsletter]", parsed.data.email);
  }
  return NextResponse.json({ ok: true });
}
