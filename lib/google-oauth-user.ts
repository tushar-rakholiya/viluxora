import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export type GoogleProfileInput = {
  email?: string | null;
  name?: string | null;
};

/**
 * Find or create a User for Google OAuth (JWT session; random password hash for DB constraint).
 */
export async function resolveGoogleOAuthUser(profile: GoogleProfileInput) {
  const email = profile.email?.toLowerCase().trim();
  if (!email) return null;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return existing;

  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const role = adminEmail && email === adminEmail ? "admin" : "user";
  const name =
    profile.name?.trim() || email.split("@")[0]?.replace(/[._]/g, " ") || "Customer";
  const password = await bcrypt.hash(randomBytes(32).toString("hex"), 12);

  return prisma.user.create({
    data: { email, name, phone: "", password, role },
  });
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}
