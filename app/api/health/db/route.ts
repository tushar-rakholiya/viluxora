import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** Quick check that MySQL is reachable with the same DATABASE_URL as the app. */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("health/db", e);
    return NextResponse.json({ ok: false, error: "Database unavailable" }, { status: 503 });
  }
}
