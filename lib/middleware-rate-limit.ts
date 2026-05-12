import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { rateLimit } from "./rate-limit";
import { applyCorsHeaders } from "./cors";

/** Auth-sensitive routes: login, register, password flows — 5 requests / 15 minutes per IP */
export const AUTH_STRICT_WINDOW_MS = 15 * 60 * 1000;
export const AUTH_STRICT_MAX = 5;

/** Default API: 60 requests / minute per IP */
export const GENERAL_WINDOW_MS = 60 * 1000;
export const GENERAL_MAX = 60;

/** Checkout / payment init + verify — 30 requests / minute per IP */
export const CHECKOUT_WINDOW_MS = 60 * 1000;
export const CHECKOUT_MAX = 30;

/** Webhooks (Razorpay, etc.) — avoid blocking provider retries */
export const WEBHOOK_WINDOW_MS = 60 * 1000;
export const WEBHOOK_MAX = 200;

/** Inngest execution endpoint — high ceiling; auth is via signing key on the route */
export const INNGEST_WINDOW_MS = 60 * 1000;
export const INNGEST_MAX = 500;

export function getClientIp(req: NextRequest): string {
  const xf = req.headers.get("x-forwarded-for");
  return xf?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

function isAuthStrictRoute(pathname: string, method: string): boolean {
  if (method !== "POST") return false;
  const strict = new Set([
    "/api/auth/register",
    "/api/auth/forgot-password",
    "/api/auth/verify-reset-otp",
    "/api/auth/reset-password",
  ]);
  if (strict.has(pathname)) return true;
  if (pathname === "/api/auth/callback/credentials") return true;
  if (pathname.endsWith("/auth/callback/credentials")) return true;
  if (pathname.endsWith("/signin/credentials")) return true;
  return false;
}

function shouldSkipRateLimit(pathname: string, method: string): boolean {
  if (method === "OPTIONS") return true;
  if (pathname === "/api/auth/session" || pathname.startsWith("/api/auth/session/")) return true;
  if (pathname === "/api/auth/csrf") return true;
  if (pathname === "/api/auth/providers") return true;
  return false;
}

/**
 * Returns a 429 NextResponse if limited, otherwise null. Uses in-memory buckets (per runtime isolate).
 * For multi-region serverless, consider Upstash Redis–backed limits in production.
 */
export function apiRateLimitResponse(req: NextRequest): NextResponse | null {
  const { pathname } = req.nextUrl;
  const method = req.method;
  if (!pathname.startsWith("/api")) return null;
  if (shouldSkipRateLimit(pathname, method)) return null;

  const ip = getClientIp(req);

  if (pathname.startsWith("/api/inngest")) {
    const r = rateLimit(`inngest:${ip}`, INNGEST_MAX, INNGEST_WINDOW_MS);
    if (!r.ok) {
      return applyCorsHeaders(
        req,
        NextResponse.json(
          { error: "Too many requests. Try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(r.retryAfter) },
          }
        )
      );
    }
    return null;
  }

  if (pathname.startsWith("/api/webhooks/")) {
    const r = rateLimit(`webhook:${ip}`, WEBHOOK_MAX, WEBHOOK_WINDOW_MS);
    if (!r.ok) {
      return applyCorsHeaders(
        req,
        NextResponse.json(
          { error: "Too many requests. Try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(r.retryAfter) },
          }
        )
      );
    }
    return null;
  }

  if (pathname.startsWith("/api/checkout/")) {
    const r = rateLimit(`checkout:${ip}`, CHECKOUT_MAX, CHECKOUT_WINDOW_MS);
    if (!r.ok) {
      return applyCorsHeaders(
        req,
        NextResponse.json(
          { error: "Too many requests. Try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(r.retryAfter) },
          }
        )
      );
    }
    return null;
  }

  if (isAuthStrictRoute(pathname, method)) {
    const r = rateLimit(`authStrict:${ip}`, AUTH_STRICT_MAX, AUTH_STRICT_WINDOW_MS);
    if (!r.ok) {
      return applyCorsHeaders(
        req,
        NextResponse.json(
          { error: "Too many requests. Try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(r.retryAfter) },
          }
        )
      );
    }
    return null;
  }

  const r = rateLimit(`apiGeneral:${ip}`, GENERAL_MAX, GENERAL_WINDOW_MS);
  if (!r.ok) {
    return applyCorsHeaders(
      req,
      NextResponse.json(
        { error: "Too many requests. Try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(r.retryAfter) },
        }
      )
    );
  }
  return null;
}
