import { NextResponse } from "next/server";

export const GENERIC_SERVER_ERROR = "Something went wrong. Please try again later.";

export function logApiError(route: string, err: unknown): void {
  console.error(`[api:${route}]`, err);
}

export function jsonInternalError(route: string, err: unknown) {
  logApiError(route, err);
  return NextResponse.json({ error: GENERIC_SERVER_ERROR }, { status: 500 });
}

export function jsonServiceUnavailable(route: string, err: unknown) {
  logApiError(route, err);
  return NextResponse.json({ error: GENERIC_SERVER_ERROR }, { status: 503 });
}
