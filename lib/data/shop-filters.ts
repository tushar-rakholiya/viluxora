import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { prismaProductTable } from "@/lib/mysql-product-table";
import { productIdsMatchingJsonSlugs } from "@/lib/prisma-json-slugs";

export type ShopColorRow = {
  _id: string;
  name: string;
  slug: string;
  hex: string;
  count: number;
};

export type ShopOccasionRow = {
  _id: string;
  name: string;
  slug: string;
  count: number;
};

export type ShopTaxonomyRow = ShopOccasionRow;

async function countProductsWithColorSlug(slug: string): Promise<number> {
  const rows = await prisma.$queryRaw<[{ c: bigint }]>(
    Prisma.sql`SELECT COUNT(*) AS c FROM ${prismaProductTable} WHERE JSON_SEARCH(\`colorSlugs\`, 'one', ${slug}, NULL, '$[*]') IS NOT NULL`
  );
  return Number(rows[0]?.c ?? 0);
}

async function countProductsWithJsonSlug(
  column: "occasionSlugs" | "keywordSlugs" | "typeSlugs",
  slug: string,
  restrictIds?: string[]
): Promise<number> {
  const ids = await productIdsMatchingJsonSlugs(column, [slug], restrictIds);
  return ids?.length ?? 0;
}

async function loadTaxonomySidebar(
  column: "occasionSlugs" | "keywordSlugs" | "typeSlugs",
  findMany: () => Promise<{ id: string; name: string; slug: string }[]>,
  restrictIds?: string[]
): Promise<ShopTaxonomyRow[]> {
  try {
    const opts = await findMany();
    const counts = await Promise.all(
      opts.map((o) => countProductsWithJsonSlug(column, o.slug, restrictIds))
    );
    return opts.map((o, i) => ({
      _id: o.id,
      name: o.name,
      slug: o.slug,
      count: counts[i] ?? 0,
    }));
  } catch {
    return [];
  }
}

export async function getShopFilterSidebarData(): Promise<{
  colors: ShopColorRow[];
  occasions: ShopOccasionRow[];
  keywords: ShopTaxonomyRow[];
  types: ShopTaxonomyRow[];
  nailDesigns: string[];
  priceMin: number;
  priceMax: number;
}> {
  const PRICE_MIN = 99;
  const PRICE_MAX = 9999;
  try {
    const options = await prisma.colorOption.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    const counts = await Promise.all(options.map((o) => countProductsWithColorSlug(o.slug)));
    const colors: ShopColorRow[] = options.map((o, i) => ({
      _id: o.id,
      name: o.name,
      slug: o.slug,
      hex: o.hex,
      count: counts[i] ?? 0,
    }));

    const occasions = await loadTaxonomySidebar("occasionSlugs", () =>
      prisma.occasion.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] })
    );
    const keywords = await loadTaxonomySidebar("keywordSlugs", () =>
      prisma.productKeyword.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] })
    );
    const types = await loadTaxonomySidebar("typeSlugs", () =>
      prisma.productType.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] })
    );

    const designs = await prisma.product.findMany({
      where: { nailDesign: { not: "" } },
      select: { nailDesign: true },
      distinct: ["nailDesign"],
    });
    const nailDesigns = designs
      .map((d) => d.nailDesign.trim())
      .filter(Boolean)
      .sort();

    return {
      colors,
      occasions,
      keywords,
      types,
      nailDesigns,
      priceMin: PRICE_MIN,
      priceMax: PRICE_MAX,
    };
  } catch {
    return {
      colors: [],
      occasions: [],
      keywords: [],
      types: [],
      nailDesigns: [],
      priceMin: PRICE_MIN,
      priceMax: PRICE_MAX,
    };
  }
}

export async function getCollectionFilterSidebarData(productIds: string[]): Promise<{
  colors: ShopColorRow[];
  occasions: ShopOccasionRow[];
  keywords: ShopTaxonomyRow[];
  types: ShopTaxonomyRow[];
  nailDesigns: string[];
  priceMin: number;
  priceMax: number;
}> {
  const PRICE_MIN = 99;
  const PRICE_MAX = 9999;
  const ids = productIds.filter(Boolean);
  if (ids.length === 0)
    return {
      colors: [],
      occasions: [],
      keywords: [],
      types: [],
      nailDesigns: [],
      priceMin: PRICE_MIN,
      priceMax: PRICE_MAX,
    };

  try {
    const options = await prisma.colorOption.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    const counts = await Promise.all(
      options.map(async (o) => {
        const rows = await prisma.$queryRaw<[{ c: bigint }]>(
          Prisma.sql`SELECT COUNT(*) AS c
            FROM ${prismaProductTable}
            WHERE id IN (${Prisma.join(ids)})
              AND JSON_SEARCH(\`colorSlugs\`, 'one', ${o.slug}, NULL, '$[*]') IS NOT NULL`
        );
        return Number(rows[0]?.c ?? 0);
      })
    );

    const colors: ShopColorRow[] = options.map((o, i) => ({
      _id: o.id,
      name: o.name,
      slug: o.slug,
      hex: o.hex,
      count: counts[i] ?? 0,
    }));

    const occasions = await loadTaxonomySidebar(
      "occasionSlugs",
      () => prisma.occasion.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
      ids
    );
    const keywords = await loadTaxonomySidebar(
      "keywordSlugs",
      () => prisma.productKeyword.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
      ids
    );
    const types = await loadTaxonomySidebar(
      "typeSlugs",
      () => prisma.productType.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
      ids
    );

    const designs = await prisma.product.findMany({
      where: { id: { in: ids }, nailDesign: { not: "" } },
      select: { nailDesign: true },
      distinct: ["nailDesign"],
    });
    const nailDesigns = designs
      .map((d) => d.nailDesign.trim())
      .filter(Boolean)
      .sort();

    return {
      colors,
      occasions,
      keywords,
      types,
      nailDesigns,
      priceMin: PRICE_MIN,
      priceMax: PRICE_MAX,
    };
  } catch {
    return {
      colors: [],
      occasions: [],
      keywords: [],
      types: [],
      nailDesigns: [],
      priceMin: PRICE_MIN,
      priceMax: PRICE_MAX,
    };
  }
}
