import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { resetPasswordSchema } from "@/lib/validators";
import { hashResetToken } from "@/lib/password-reset-token";
import { clearLoginLockout } from "@/lib/login-lockout";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { token, password } = parsed.data;
  const tokenHash = hashResetToken(token);

  try {
    const row = await prisma.passwordResetToken.findFirst({
      where: {
        tokenHash,
        otpHash: null,
        expiresAt: { gt: new Date() },
      },
    });
    if (!row) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Request a new one from Forgot password." },
        { status: 400 }
      );
    }

    const hash = await bcrypt.hash(password, 12);
    const accountEmailRow = await prisma.user.findUnique({
      where: { id: row.userId },
      select: { email: true },
    });

    await prisma.$transaction([
      prisma.user.update({
        where: { id: row.userId },
        data: { password: hash },
      }),
      prisma.passwordResetToken.deleteMany({ where: { userId: row.userId } }),
    ]);

    if (accountEmailRow) await clearLoginLockout(accountEmailRow.email);

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("reset-password", e);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
