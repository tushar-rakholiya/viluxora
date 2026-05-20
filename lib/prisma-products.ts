import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { prismaProductTable } from "@/lib/mysql-product-table";
import { productIdsMatchingJsonSlugs } from "@/lib/prisma-json-slugs";

const SLUG_SAFE = /^[a-z0-9-]+$/i;

/** MySQL JSON array `occasionSlugs` contains this slug. */
export async function productIdsMatchingOccasionSlugs(slugs: string[]): Promise<string[] | null> {
  return productIdsMatchingJsonSlugs("occasionSlugs", slugs);
}

export async function productIdsMatchingKeywordSlugs(slugs: string[]): Promise<string[] | null> {
  return productIdsMatchingJsonSlugs("keywordSlugs", slugs);
}

export async function productIdsMatchingTypeSlugs(slugs: string[]): Promise<string[] | null> {
  return productIdsMatchingJsonSlugs("typeSlugs", slugs);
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
  /** Single ProductKeyword.slug */
  keyword?: string | null;
  /** Single ProductType.slug */
  type?: string | null;
  design?: string | null;
  minPrice?: string | null;
  maxPrice?: string | null;
  featured?: string | null;
};

type IdRestriction =
  | { kind: "none" }
  | { kind: "set"; ids: string[] };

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

  /** `null` from matchers = invalid / nothing to query — skip (do not treat as “no products”). */
  let idScope: IdRestriction | undefined;

  const multi =
    params.colors?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];

  const [colorIds, occasionIds, keywordIds, typeIds] = await Promise.all([
    (async (): Promise<string[] | null | "skip"> => {
      if (multi.length > 0) return productIdsMatchingColors(multi);
      if (params.color?.trim()) return productIdsMatchingColors([params.color.trim()]);
      return "skip";
    })(),
    (async (): Promise<string[] | null | "skip"> => {
      const occasion = params.occasion?.trim();
      if (!occasion) return "skip";
      return productIdsMatchingOccasionSlugs([occasion]);
    })(),
    (async (): Promise<string[] | null | "skip"> => {
      const keyword = params.keyword?.trim();
      if (!keyword) return "skip";
      return productIdsMatchingKeywordSlugs([keyword]);
    })(),
    (async (): Promise<string[] | null | "skip"> => {
      const type = params.type?.trim();
      if (!type) return "skip";
      return productIdsMatchingTypeSlugs([type]);
    })(),
  ]);

  if (colorIds !== "skip") {
    if (colorIds === null) {
      /* invalid slugs — ignore color filter */
    } else if (colorIds.length === 0) {
      idScope = { kind: "none" };
    } else {
      idScope = { kind: "set", ids: colorIds };
    }
  }

  function intersectSlugFilter(ids: string[] | null) {
    if (ids === null) return;
    if (ids.length === 0) {
      idScope = { kind: "none" };
    } else if (idScope?.kind === "none") {
      /* already impossible */
    } else if (idScope?.kind === "set") {
      const next = idScope.ids.filter((id) => ids.includes(id));
      idScope = next.length === 0 ? { kind: "none" } : { kind: "set", ids: next };
    } else {
      idScope = { kind: "set", ids };
    }
  }

  if (occasionIds !== "skip") intersectSlugFilter(occasionIds);
  if (keywordIds !== "skip") intersectSlugFilter(keywordIds);
  if (typeIds !== "skip") intersectSlugFilter(typeIds);

  if (idScope?.kind === "none") {
    and.push({ id: { in: [] } });
  } else if (idScope?.kind === "set" && idScope.ids.length > 0) {
    and.push({ id: { in: idScope.ids } });
  }

  const design = params.design?.trim();
  if (design) {
    // MySQL string filters do not support Prisma's insensitive mode (PostgreSQL/Mongo only).
    and.push({ nailDesign: { equals: design } });
  }

  const q = params.q?.trim();
  if (q) {
    const qLower = q.toLowerCase();
    let keywordProductIds: string[] = [];
    try {
      const keywords = await prisma.productKeyword.findMany({
        where: {
          OR: [
            { name: { contains: q } },
            { slug: { contains: qLower } },
          ],
        },
        select: { slug: true },
      });
      if (keywords.length > 0) {
        const ids = await productIdsMatchingKeywordSlugs(keywords.map((k) => k.slug));
        if (ids?.length) keywordProductIds = ids;
      }
    } catch {
      /* keywords table may not exist until migration */
    }

    and.push({
      OR: [
        { name: { contains: q } },
        { description: { contains: q } },
        ...(keywordProductIds.length > 0 ? [{ id: { in: keywordProductIds } }] : []),
      ],
    });
  }

  let min = params.minPrice ? Number(params.minPrice) : NaN;
  let max = params.maxPrice ? Number(params.maxPrice) : NaN;
  if (!Number.isNaN(min) && !Number.isNaN(max) && min > max) {
    const t = min;
    min = max;
    max = t;
  }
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
