import { NextResponse } from "next/server";
import { verifyResetOtpSchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { verifyOtpAndMintResetToken } from "@/lib/password-reset-challenge";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = verifyResetOtpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const limitedEmail = rateLimit(`verify-reset-otp:em:${email}`, 25, 3_600_000);
  if (!limitedEmail.ok) {
    return NextResponse.json(
      { error: "Too many attempts for this email. Wait and try again later." },
      { status: 429, headers: { "Retry-After": String(limitedEmail.retryAfter) } }
    );
  }

  const result = await verifyOtpAndMintResetToken(email, parsed.data.otp);

  if (result.ok === false) {
    if (result.reason === "locked_out") {
      return NextResponse.json(
        {
          error:
            "Too many incorrect codes. Request a new code from Forgot password.",
        },
        { status: 429 }
      );
    }
    if (result.reason === "expired") {
      return NextResponse.json({ error: "Code expired or not found. Request a new code." }, { status: 400 });
    }
    return NextResponse.json({ error: "Invalid verification code." }, { status: 400 });
  }

  return NextResponse.json({ ok: true as const, resetToken: result.resetToken });
}
