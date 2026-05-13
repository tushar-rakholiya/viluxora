import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { prismaProductTable } from "@/lib/mysql-product-table";

const SLUG_SAFE = /^[a-z0-9-]+$/i;

/** MySQL JSON array `occasionSlugs` contains this slug. */
export async function productIdsMatchingOccasionSlugs(slugs: string[]): Promise<string[] | null> {
  const clean = slugs.map((s) => s.trim()).filter((s) => SLUG_SAFE.test(s));
  if (clean.length === 0) return null;

  const parts = clean.map(
    (s) => Prisma.sql`JSON_SEARCH(\`occasionSlugs\`, 'one', ${s}, NULL, '$[*]') IS NOT NULL`
  );
  const rows = await prisma.$queryRaw<{ id: string }[]>(
    Prisma.sql`SELECT id FROM ${prismaProductTable} WHERE ${Prisma.join(parts, " OR ")}`
  );
  return rows.map((r) => r.id);
}

/** MySQL JSON array contains any of these color slugs (OR). */
export async function productIdsMatchingColors(slugs: string[]): Promise<string[] | null> {
  const clean = slugs.map((s) => s.trim()).filter((s) => SLUG_SAFE.test(s));
  if (clean.length === 0) return null;

  const parts = clean.map(
    (s) => Prisma.sql`JSON_SEARCH(\`colorSlugs\`, 'one', ${s}, NULL, '$[*]') IS NOT NULL`
  );
  const rows = await prisma.$queryRaw<{ id: string }[]>(
    Prisma.sql`SELECT id FROM ${prismaProductTable} WHERE ${Prisma.join(parts, " OR ")}`
  );
  return rows.map((r) => r.id);
}

export function sortOrderFromParam(sort?: string | null): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price-asc":
      return [{ price: "asc" }];
    case "price-desc":
      return [{ price: "desc" }];
    case "name":
      return [{ name: "asc" }];
    default:
      return [{ createdAt: "desc" }];
  }
}

export type ShopParams = {
  category?: string | null;
  q?: string | null;
  color?: string | null;
  colors?: string | null;
  /** Single Occasion.slug (shop sidebar) */
  occasion?: string | null;
  design?: string | null;
  minPrice?: string | null;
  maxPrice?: string | null;
  featured?: string | null;
};

export async function buildProductWhere(
  params: ShopParams
): Promise<Prisma.ProductWhereInput> {
  const and: Prisma.ProductWhereInput[] = [];

  if (params.category && params.category !== "all") {
    and.push({ category: params.category });
  }

  if (params.featured === "true") {
    and.push({ featured: true });
  }

  const multi =
    params.colors?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  if (multi.length > 0) {
    const ids = await productIdsMatchingColors(multi);
    if (ids && ids.length > 0) {
      and.push({ id: { in: ids } });
    } else {
      and.push({ id: { in: [] } });
    }
  } else if (params.color?.trim()) {
    const ids = await productIdsMatchingColors([params.color.trim()]);
    if (ids && ids.length > 0) {
      and.push({ id: { in: ids } });
    } else {
      and.push({ id: { in: [] } });
    }
  }

  const occasion = params.occasion?.trim();
  if (occasion) {
    const ids = await productIdsMatchingOccasionSlugs([occasion]);
    if (ids && ids.length > 0) {
      and.push({ id: { in: ids } });
    } else {
      and.push({ id: { in: [] } });
    }
  }

  const design = params.design?.trim();
  if (design) {
    // MySQL string filters do not support Prisma's insensitive mode (PostgreSQL/Mongo only).
    and.push({ nailDesign: { equals: design } });
  }

  const q = params.q?.trim();
  if (q) {
    and.push({
      OR: [
        { name: { contains: q } },
        { description: { contains: q } },
      ],
    });
  }

  const min = params.minPrice ? Number(params.minPrice) : NaN;
  const max = params.maxPrice ? Number(params.maxPrice) : NaN;
  if (!Number.isNaN(min) || !Number.isNaN(max)) {
    const price: Prisma.FloatFilter = {};
    if (!Number.isNaN(min) && min >= 0) price.gte = min;
    if (!Number.isNaN(max) && max >= 0) price.lte = max;
    if (Object.keys(price).length) and.push({ price });
  }

  if (and.length === 0) return {};
  if (and.length === 1) return and[0]!;
  return { AND: and };
}
