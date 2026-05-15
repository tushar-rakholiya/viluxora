import { NextResponse } from "next/server";
import { requireAdminFromRequest } from "@/lib/auth-helpers";

/** Admin auth for App Router route handlers (uses JWT from cookies). */
export async function requireAdminRoute(req: Request) {
  const auth = await requireAdminFromRequest(req);
  if (auth.error === "ServerError") {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Server misconfiguration (NEXTAUTH_SECRET missing)." },
        { status: 500 }
      ),
    };
  }
  if (auth.error === "Unauthorized") {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Please sign in as admin." }, { status: 401 }),
    };
  }
  if (auth.error === "Forbidden") {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Admin access required." }, { status: 403 }),
    };
  }
  return { ok: true as const };
}
