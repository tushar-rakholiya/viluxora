import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { taxonomyUpdateSchema } from "@/lib/validators";
import { requireAdmin } from "@/lib/auth-helpers";
import { handleAdminDelete } from "@/lib/admin-delete-record";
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

  const parsed = taxonomyUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const u = parsed.data;
  const existing = await prisma.productKeyword.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let nextSlug = existing.slug;
  if (u.slug !== undefined && u.slug.trim()) {
    let slug = slugify(u.slug.trim());
    if (!slug) slug = existing.slug;
    let n = 0;
    let trySlug = slug;
    while (await prisma.productKeyword.findFirst({ where: { slug: trySlug, NOT: { id } } })) {
      trySlug = `${slug}-${++n}`;
    }
    nextSlug = trySlug;
  }

  try {
    const row = await prisma.productKeyword.update({
      where: { id },
      data: {
        name: u.name !== undefined ? u.name.trim() : undefined,
        slug: nextSlug !== existing.slug ? nextSlug : undefined,
        sortOrder: u.sortOrder,
      },
    });
    return NextResponse.json({ keyword: { ...row, _id: row.id } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: Params) {
  const { id } = await params;
  return handleAdminDelete(req, id, () => prisma.productKeyword.delete({ where: { id } }), "Keyword");
}
