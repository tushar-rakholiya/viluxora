import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { occasionUpdateSchema } from "@/lib/validators";
import { requireAdmin } from "@/lib/auth-helpers";
import { slugify } from "@/lib/slug";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }

  const { id } = await params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = occasionUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const u = parsed.data;
  const existing = await prisma.occasion.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let nextSlug = existing.slug;
  if (u.slug !== undefined && u.slug.trim()) {
    let slug = slugify(u.slug.trim());
    if (!slug) slug = existing.slug;
    let n = 0;
    let trySlug = slug;
    while (await prisma.occasion.findFirst({ where: { slug: trySlug, NOT: { id } } })) {
      trySlug = `${slug}-${++n}`;
    }
    nextSlug = trySlug;
  }

  try {
    const row = await prisma.occasion.update({
      where: { id },
      data: {
        name: u.name !== undefined ? u.name.trim() : undefined,
        slug: nextSlug !== existing.slug ? nextSlug : undefined,
        sortOrder: u.sortOrder,
      },
    });
    return NextResponse.json({ occasion: { ...row, _id: row.id } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error === "Forbidden" ? 403 : 401 }
    );
  }

  const { id } = await params;
  try {
    await prisma.occasion.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
