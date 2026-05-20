import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { prismaProductTable } from "@/lib/mysql-product-table";

const SLUG_SAFE = /^[a-z0-9-]+$/i;

type JsonSlugColumn = "occasionSlugs" | "keywordSlugs" | "typeSlugs";

/** MySQL JSON array column contains any of these slugs (OR). */
export async function productIdsMatchingJsonSlugs(
  column: JsonSlugColumn,
  slugs: string[],
  restrictIds?: string[]
): Promise<string[] | null> {
  const clean = slugs.map((s) => s.trim()).filter((s) => SLUG_SAFE.test(s));
  if (clean.length === 0) return null;

  const col = Prisma.raw(`\`${column}\``);
  const parts = clean.map(
    (s) => Prisma.sql`JSON_SEARCH(${col}, 'one', ${s}, NULL, '$[*]') IS NOT NULL`
  );

  try {
    if (restrictIds?.length) {
      if (restrictIds.length === 0) return [];
      const rows = await prisma.$queryRaw<{ id: string }[]>(
        Prisma.sql`SELECT id FROM ${prismaProductTable}
          WHERE id IN (${Prisma.join(restrictIds.map((id) => Prisma.sql`${id}`))})
          AND (${Prisma.join(parts, " OR ")})`
      );
      return rows.map((r) => r.id);
    }
    const rows = await prisma.$queryRaw<{ id: string }[]>(
      Prisma.sql`SELECT id FROM ${prismaProductTable} WHERE ${Prisma.join(parts, " OR ")}`
    );
    return rows.map((r) => r.id);
  } catch {
    return [];
  }
}
