import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { generateOtpCode, hashEmailOtp } from "@/lib/otp-crypto";
import { hashResetToken } from "@/lib/password-reset-token";
import { sendAccountOtpEmail, type AccountOtpReason } from "@/lib/send-account-otp-email";

const OTP_MS = 15 * 60 * 1000;

/**
 * Replaces any existing reset rows, stores hashed OTP, sends email.
 */
export async function startPasswordResetOtpChallenge(
  userId: string,
  email: string,
  reason: AccountOtpReason
): Promise<{ ok: true } | { ok: false; reason: "missing_key" | "api_error"; detail?: string }> {
  const normalized = email.toLowerCase().trim();
  const otp = generateOtpCode();
  const otpHash = hashEmailOtp(normalized, otp);
  const expiresAt = new Date(Date.now() + OTP_MS);

  await prisma.passwordResetToken.deleteMany({ where: { userId } });
  await prisma.passwordResetToken.create({
    data: {
      userId,
      otpHash,
      otpAttempts: 0,
      tokenHash: null,
      expiresAt,
    },
  });

  const sent = await sendAccountOtpEmail(normalized, otp, reason);
  if (!sent.ok) {
    await prisma.passwordResetToken.deleteMany({ where: { userId } });
  }
  return sent;
}

const MAX_OTP_ATTEMPTS = 5;

export type VerifyOtpResult =
  | { ok: true; resetToken: string }
  | { ok: false; reason: "invalid" | "locked_out" | "expired" };

/**
 * Validates OTP and issues a one-time long token for `/api/auth/reset-password`.
 */
export async function verifyOtpAndMintResetToken(email: string, otp: string): Promise<VerifyOtpResult> {
  const normalized = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user) {
    return { ok: false, reason: "invalid" };
  }

  const row = await prisma.passwordResetToken.findFirst({
    where: {
      userId: user.id,
      otpHash: { not: null },
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!row || !row.otpHash) {
    return { ok: false, reason: "expired" };
  }

  const expectedHash = hashEmailOtp(normalized, otp);
  if (row.otpHash !== expectedHash) {
    const attempts = row.otpAttempts + 1;
    if (attempts >= MAX_OTP_ATTEMPTS) {
      await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
      return { ok: false, reason: "locked_out" };
    }
    await prisma.passwordResetToken.update({
      where: { id: row.id },
      data: { otpAttempts: attempts },
    });
    return { ok: false, reason: "invalid" };
  }

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);

  await prisma.passwordResetToken.update({
    where: { id: row.id },
    data: {
      otpHash: null,
      otpAttempts: 0,
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });

  return { ok: true, resetToken: rawToken };
}
