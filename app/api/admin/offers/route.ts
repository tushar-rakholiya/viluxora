import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { offerCreateSchema, offerUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }

  const rows = await prisma.offer.findMany({
    orderBy: [{ placement: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({
    offers: rows.map((o) => ({
      id: o.id,
      placement: o.placement,
      text: o.text,
      href: o.href ?? null,
      enabled: o.enabled,
      sortOrder: o.sortOrder,
      createdAt: o.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = offerCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const d = parsed.data;
  const created = await prisma.offer.create({
    data: {
      placement: d.placement,
      text: d.text.trim(),
      href: d.href ? d.href.trim() : null,
      enabled: d.enabled ?? true,
      sortOrder: d.sortOrder ?? 0,
    },
  });

  return NextResponse.json({
    offer: {
      id: created.id,
      placement: created.placement,
      text: created.text,
      href: created.href ?? null,
      enabled: created.enabled,
      sortOrder: created.sortOrder,
    },
  });
}

export async function PATCH(req: Request) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const idVal = (body as { id?: unknown }).id;
  const id = typeof idVal === "string" ? idVal : "";
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const parsed = offerUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const u = parsed.data;
  const updated = await prisma.offer.update({
    where: { id },
    data: {
      ...(u.placement !== undefined ? { placement: u.placement } : {}),
      ...(u.text !== undefined ? { text: u.text.trim() } : {}),
      ...(u.href !== undefined ? { href: u.href ? u.href.trim() : null } : {}),
      ...(u.enabled !== undefined ? { enabled: u.enabled } : {}),
      ...(u.sortOrder !== undefined ? { sortOrder: u.sortOrder } : {}),
    },
  });

  return NextResponse.json({
    offer: {
      id: updated.id,
      placement: updated.placement,
      text: updated.text,
      href: updated.href ?? null,
      enabled: updated.enabled,
      sortOrder: updated.sortOrder,
    },
  });
}

export async function DELETE(req: Request) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const idVal = (body as { id?: unknown }).id;
  const id = typeof idVal === "string" ? idVal : "";
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  try {
    await prisma.offer.delete({ where: { id } });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

