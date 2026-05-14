import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { startPasswordResetOtpChallenge } from "@/lib/password-reset-challenge";
import { resendKeyDiagnostics } from "@/lib/resend-key";

const GENERIC_OK = {
  ok: true as const,
  message:
    "If an account exists for that email, you will receive a 6-digit code shortly. It expires in 15 minutes.",
};

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();

  const limitedEmail = rateLimit(`forgot-pw:em:${email}`, 5, 3_600_000);
  if (!limitedEmail.ok) {
    return NextResponse.json(
      {
        error:
          "Too many reset attempts for this email. Wait before trying again, or verify you use the exact address you registered with.",
      },
      { status: 429, headers: { "Retry-After": String(limitedEmail.retryAfter) } }
    );
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(GENERIC_OK);
    }

    const sent = await startPasswordResetOtpChallenge(user.id, user.email, "forgot");

    if (!sent.ok) {
      if (sent.reason === "api_error") {
        console.error(
          "[forgot-password] Resend API error:",
          sent.detail,
          "keyDiagnostics",
          resendKeyDiagnostics()
        );
        return NextResponse.json(
          { error: "Could not send email right now. Try again later or contact support." },
          { status: 503 }
        );
      }
      if (sent.reason === "missing_key") {
        console.error(
          "[forgot-password] RESEND_API_KEY is not set — add it to .env.local to send reset codes."
        );
        return NextResponse.json(
          {
            error:
              "Password reset email is not configured on this server. Please contact Vi.Luxora support or set RESEND_API_KEY.",
          },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(GENERIC_OK);
  } catch (e) {
    console.error("forgot-password", e);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
