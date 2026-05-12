import { createHmac, randomInt } from "crypto";

/** 6-digit OTP for email verification. */
export function generateOtpCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashEmailOtp(email: string, otp: string): string {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.RESEND_API_KEY ?? "dev-only";
  return createHmac("sha256", secret).update(`${email.toLowerCase().trim()}:${otp}`, "utf8").digest("hex");
}
