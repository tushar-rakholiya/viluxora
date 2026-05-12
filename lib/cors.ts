import type { NextRequest } from "next/server";
import type { NextResponse } from "next/server";

/**
 * Comma-separated allowed browser origins for CORS (e.g. https://viluxora.vercel.app,http://localhost:3000).
 * Do not use "*". If unset, falls back to the origin of NEXTAUTH_URL plus localhost.
 */
export function parseAllowedOrigins(): string[] {
  const raw = process.env.ALLOWED_ORIGINS?.trim();
  if (raw) {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const base = process.env.NEXTAUTH_URL?.trim();
  if (base) {
    try {
      return [new URL(base).origin];
    } catch {
      /* ignore */
    }
  }
  return ["http://localhost:3000"];
}

export function applyCorsHeaders(req: NextRequest, res: NextResponse): NextResponse {
  const origin = req.headers.get("origin");
  const allowed = parseAllowedOrigins();
  if (origin && allowed.includes(origin)) {
    res.headers.set("Access-Control-Allow-Origin", origin);
    res.headers.set("Access-Control-Allow-Credentials", "true");
  }
  res.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  res.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-Requested-With, X-CSRF-Token"
  );
  res.headers.set("Access-Control-Max-Age", "86400");
  return res;
}

export function corsPreflightResponse(req: NextRequest): Response {
  const allowed = parseAllowedOrigins();
  const origin = req.headers.get("origin");
  const headers = new Headers();
  if (origin && allowed.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Credentials", "true");
  }
  headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-Requested-With, X-CSRF-Token"
  );
  headers.set("Access-Control-Max-Age", "86400");
  return new Response(null, { status: 204, headers });
}
