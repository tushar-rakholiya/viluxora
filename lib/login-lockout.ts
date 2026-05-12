import { prisma } from "@/lib/prisma";
import { startPasswordResetOtpChallenge } from "@/lib/password-reset-challenge";

const MAX_FAILS_BEFORE_LOCK = 5;
const LOCK_MS = 2 * 60 * 60 * 1000;

export async function pruneExpiredLockout(email: string): Promise<void> {
  const row = await prisma.loginLockout.findUnique({ where: { email } });
  if (row?.lockedUntil && row.lockedUntil <= new Date()) {
    await prisma.loginLockout.delete({ where: { email } }).catch(() => {});
  }
}

export async function isLoginLocked(email: string): Promise<boolean> {
  await pruneExpiredLockout(email);
  const row = await prisma.loginLockout.findUnique({ where: { email } });
  return !!(row?.lockedUntil && row.lockedUntil > new Date());
}

export async function clearLoginLockout(email: string): Promise<void> {
  await prisma.loginLockout.deleteMany({ where: { email } });
}

/**
 * Call when password was wrong for an existing user (email is normalized).
 */
export async function recordFailedPasswordAttempt(
  email: string,
  userId: string
): Promise<void> {
  await prisma.loginLockout.upsert({
    where: { email },
    create: { email, failCount: 1 },
    update: { failCount: { increment: 1 } },
  });

  const updated = await prisma.loginLockout.findUnique({ where: { email } });
  if (!updated || updated.failCount < MAX_FAILS_BEFORE_LOCK) return;

  await prisma.loginLockout.update({
    where: { email },
    data: {
      failCount: 0,
      lockedUntil: new Date(Date.now() + LOCK_MS),
    },
  });

  const sent = await startPasswordResetOtpChallenge(userId, email, "locked");
  if (!sent.ok) {
    console.error("[login-lockout] Could not email security OTP:", sent.reason, sent.detail);
    await prisma.loginLockout.update({
      where: { email },
      data: {
        lockedUntil: null,
        failCount: Math.max(0, MAX_FAILS_BEFORE_LOCK - 1),
      },
    });
  }
}
