import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminFromRequest } from "@/lib/auth-helpers";
import { customNailDesignSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

function normalizePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  return digits.slice(-10);
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminFromRequest(req);
  if (auth.error === "ServerError") {
    return NextResponse.json({ error: "Cannot verify login." }, { status: 503 });
  }
  if (auth.error === "Forbidden" || auth.error === "Unauthorized") {
    return NextResponse.json(
      { error: auth.error === "Forbidden" ? "Forbidden" : "Not signed in." },
      { status: auth.error === "Forbidden" ? 403 : 401 },
    );
  }

  try {
    const rows = await prisma.customNailDesignRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    return NextResponse.json({
      requests: rows.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        phone: r.phone,
        notes: r.notes,
        designImage: r.designImage,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = customNailDesignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const phone = normalizePhone(parsed.data.phone);
  if (phone.length < 10) {
    return NextResponse.json({ error: { phone: ["Enter a valid 10-digit mobile number"] } }, { status: 400 });
  }

  try {
    const row = await prisma.customNailDesignRequest.create({
      data: {
        name: parsed.data.name.trim(),
        email: parsed.data.email.trim().toLowerCase(),
        phone,
        notes: (parsed.data.notes ?? "").trim(),
        designImage: parsed.data.designImage,
      },
    });
    return NextResponse.json({
      ok: true,
      id: row.id,
      message: "Thank you! We'll contact you on WhatsApp within 24 hours.",
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2000") {
      return NextResponse.json(
        { error: "Image is too large. Try a smaller JPG or PNG (under 2 MB)." },
        { status: 400 },
      );
    }
    console.error(e);
    return NextResponse.json({ error: "Could not save your request. Please try again." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminFromRequest(req);
  if (auth.error === "ServerError") {
    return NextResponse.json({ error: "Cannot verify login." }, { status: 503 });
  }
  if (auth.error === "Forbidden" || auth.error === "Unauthorized") {
    return NextResponse.json(
      { error: auth.error === "Forbidden" ? "Forbidden" : "Not signed in." },
      { status: auth.error === "Forbidden" ? 403 : 401 },
    );
  }

  const id = new URL(req.url).searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  try {
    await prisma.customNailDesignRequest.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
