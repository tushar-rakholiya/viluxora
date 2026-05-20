import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { taxonomyCreateSchema } from "@/lib/validators";
import { requireAdmin } from "@/lib/auth-helpers";
import { slugify } from "@/lib/slug";

export async function GET() {
  try {
    const rows = await prisma.productKeyword.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return NextResponse.json({
      keywords: rows.map((o) => ({ ...o, _id: o.id })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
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

  const parsed = taxonomyCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { name, sortOrder } = parsed.data;
  let slug = (parsed.data.slug?.trim() && slugify(parsed.data.slug.trim())) || slugify(name.trim());
  if (!slug) slug = `keyword-${Date.now()}`;

  let n = 0;
  let trySlug = slug;
  while (await prisma.productKeyword.findUnique({ where: { slug: trySlug } })) {
    trySlug = `${slug}-${++n}`;
  }

  try {
    const row = await prisma.productKeyword.create({
      data: { name: name.trim(), slug: trySlug, sortOrder: sortOrder ?? 0 },
    });
    return NextResponse.json({ keyword: { ...row, _id: row.id } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not create keyword" }, { status: 500 });
  }
}
