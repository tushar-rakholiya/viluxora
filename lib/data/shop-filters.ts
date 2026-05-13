import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { prismaProductTable } from "@/lib/mysql-product-table";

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

async function countProductsWithColorSlug(slug: string): Promise<number> {
  const rows = await prisma.$queryRaw<[{ c: bigint }]>(
    Prisma.sql`SELECT COUNT(*) AS c FROM ${prismaProductTable} WHERE JSON_SEARCH(\`colorSlugs\`, 'one', ${slug}, NULL, '$[*]') IS NOT NULL`
  );
  return Number(rows[0]?.c ?? 0);
}

async function countProductsWithOccasionSlug(slug: string, restrictIds?: string[]): Promise<number> {
  try {
    if (restrictIds && restrictIds.length === 0) return 0;
    if (restrictIds?.length) {
      const rows = await prisma.$queryRaw<[{ c: bigint }]>(
        Prisma.sql`SELECT COUNT(*) AS c FROM ${prismaProductTable}
          WHERE id IN (${Prisma.join(restrictIds.map((id) => Prisma.sql`${id}`))})
          AND JSON_SEARCH(\`occasionSlugs\`, 'one', ${slug}, NULL, '$[*]') IS NOT NULL`
      );
      return Number(rows[0]?.c ?? 0);
    }
    const rows = await prisma.$queryRaw<[{ c: bigint }]>(
      Prisma.sql`SELECT COUNT(*) AS c FROM ${prismaProductTable}
        WHERE JSON_SEARCH(\`occasionSlugs\`, 'one', ${slug}, NULL, '$[*]') IS NOT NULL`
    );
    return Number(rows[0]?.c ?? 0);
  } catch {
    return 0;
  }
}

export async function getShopFilterSidebarData(): Promise<{
  colors: ShopColorRow[];
  occasions: ShopOccasionRow[];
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

    const occasionOpts = await prisma.occasion.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    const occasionCounts = await Promise.all(
      occasionOpts.map((o) => countProductsWithOccasionSlug(o.slug))
    );
    const occasions: ShopOccasionRow[] = occasionOpts.map((o, i) => ({
      _id: o.id,
      name: o.name,
      slug: o.slug,
      count: occasionCounts[i] ?? 0,
    }));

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
      nailDesigns,
      priceMin: PRICE_MIN,
      priceMax: PRICE_MAX,
    };
  } catch {
    return {
      colors: [],
      occasions: [],
      nailDesigns: [],
      priceMin: PRICE_MIN,
      priceMax: PRICE_MAX,
    };
  }
}

export async function getCollectionFilterSidebarData(productIds: string[]): Promise<{
  colors: ShopColorRow[];
  occasions: ShopOccasionRow[];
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

    const occasionOpts = await prisma.occasion.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    const occasionCounts = await Promise.all(
      occasionOpts.map((o) => countProductsWithOccasionSlug(o.slug, ids))
    );
    const occasions: ShopOccasionRow[] = occasionOpts.map((o, i) => ({
      _id: o.id,
      name: o.name,
      slug: o.slug,
      count: occasionCounts[i] ?? 0,
    }));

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
      nailDesigns,
      priceMin: PRICE_MIN,
      priceMax: PRICE_MAX,
    };
  } catch {
    return {
      colors: [],
      occasions: [],
      nailDesigns: [],
      priceMin: PRICE_MIN,
      priceMax: PRICE_MAX,
    };
  }
}
