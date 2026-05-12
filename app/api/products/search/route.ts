import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const MAX_Q = 80;
const TAKE = 120;
const RETURN_PRODUCTS = 60;

function tokenizeName(name: string): string[] {
  return name
    .split(/[\s,·]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/** Unique suggestions: matching product names + words from names that contain the query. */
function buildSuggestions(names: string[], qLower: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (s: string) => {
    const key = s.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(s);
  };

  for (const name of names) {
    if (name.toLowerCase().includes(qLower)) add(name);
    for (const token of tokenizeName(name)) {
      if (token.toLowerCase().includes(qLower)) add(token);
    }
  }

  out.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  return out.slice(0, 18);
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const raw = searchParams.get("q") ?? "";
    const q = raw.trim();
    if (q.length === 0) {
      return NextResponse.json({ suggestions: [], products: [] });
    }
    if (q.length > MAX_Q) {
      return NextResponse.json({ error: "Query too long" }, { status: 400 });
    }

    const products = await prisma.product.findMany({
      where: {
        name: { contains: q },
      },
      orderBy: { name: "asc" },
      take: TAKE,
      select: {
        id: true,
        slug: true,
        name: true,
        price: true,
        images: true,
      },
    });

    const qLower = q.toLowerCase();
    const names = products.map((p) => p.name);
    const suggestions = buildSuggestions(names, qLower);

    const list = products.slice(0, RETURN_PRODUCTS).map((p) => {
      const imgs = (p.images as unknown as string[]) ?? [];
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        price: p.price,
        image: imgs[0] ?? null,
      };
    });

    return NextResponse.json({ suggestions, products: list });
  } catch (e) {
    console.error("GET /api/products/search", e);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
