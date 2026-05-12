import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { colorOptionSchema } from "@/lib/validators";
import { requireAdmin } from "@/lib/auth-helpers";
import { slugify } from "@/lib/slug";

async function countBySlug(slug: string): Promise<number> {
  const rows = await prisma.$queryRaw<[{ c: bigint }]>(
    Prisma.sql`SELECT COUNT(*) AS c FROM Product WHERE JSON_CONTAINS(\`colorSlugs\`, ${JSON.stringify(slug)}, '$')`
  );
  return Number(rows[0]?.c ?? 0);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("all") === "1") {
    const { error } = await requireAdmin();
    if (error) {
      return NextResponse.json(
        { error: error === "Forbidden" ? "Forbidden" : "Unauthorized" },
        { status: error === "Forbidden" ? 403 : 401 }
      );
    }
    try {
      const options = await prisma.colorOption.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      });
      return NextResponse.json({
        colors: options.map((o) => ({ ...o, _id: o.id })),
      });
    } catch (e) {
      console.error(e);
      return NextResponse.json({ error: "Failed" }, { status: 500 });
    }
  }

  try {
    const options = await prisma.colorOption.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    const colors = await Promise.all(
      options.map(async (o) => ({
        ...o,
        _id: o.id,
        count: await countBySlug(o.slug),
      }))
    );
    return NextResponse.json({ colors });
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
  const parsed = colorOptionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }
  const slug = parsed.data.slug?.trim() || slugify(parsed.data.name);
  const created = await prisma.colorOption.create({
    data: { ...parsed.data, slug },
  });
  return NextResponse.json({ color: { ...created, _id: created.id } });
}
