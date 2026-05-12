import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getSession() {
  return getServerSession(authOptions);
}

/**
 * App Router Route Handler auth: reads the NextAuth JWT from cookies reliably (getServerSession can be flaky here).
 */
export async function requireAdminFromRequest(req: NextRequest | Request) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) {
    console.error("[auth] NEXTAUTH_SECRET is not set.");
    return { error: "ServerError" as const };
  }
  const token = await getToken({ req: req as NextRequest, secret });
  if (!token?.sub) {
    return { error: "Unauthorized" as const };
  }
  if (token.role !== "admin") {
    return { error: "Forbidden" as const };
  }
  return { error: null };
}

export async function requireAuth() {
  const session = await getSession();
  if (!session?.user?.id) {
    return { session: null, error: "Unauthorized" as const };
  }
  return { session, error: null };
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session?.user?.id || session.user.role !== "admin") {
    return { session: null, error: "Forbidden" as const };
  }
  return { session, error: null };
}
