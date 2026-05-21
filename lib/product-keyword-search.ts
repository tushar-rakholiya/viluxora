import { prisma } from "@/lib/prisma";
import { productIdsMatchingJsonSlugs } from "@/lib/prisma-json-slugs";

/** Turn a search phrase into a slug-style token (e.g. "black beast" → "black-beast"). */
export function searchPhraseToSlug(q: string): string {
  return q
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Admin “search keywords” — aliases for product discovery (not shop sidebar filters).
 * Example: product “Corent Nail” tagged with keyword “black beast” → shopper searches “black beast”.
 */
export async function findKeywordSlugsForSearchQuery(q: string): Promise<string[]> {
  const trimmed = q.trim();
  if (!trimmed) return [];

  const qLower = trimmed.toLowerCase();
  const slugGuess = searchPhraseToSlug(trimmed);

  try {
    const rows = await prisma.productKeyword.findMany({
      where: {
        OR: [
          { name: { contains: trimmed } },
          { slug: { contains: qLower } },
          ...(slugGuess ? [{ slug: slugGuess }] : []),
        ],
      },
      select: { slug: true },
    });
    return [...new Set(rows.map((r) => r.slug).filter(Boolean))];
  } catch {
    return [];
  }
}

/** Product ids tagged with any keyword that matches the search phrase. */
export async function productIdsFromKeywordSearch(q: string): Promise<string[]> {
  const slugs = await findKeywordSlugsForSearchQuery(q);
  if (slugs.length === 0) return [];
  const ids = await productIdsMatchingJsonSlugs("keywordSlugs", slugs);
  return ids ?? [];
}

/** Keyword display names that match the query (for search suggestions). */
export async function findKeywordNamesForSearchQuery(q: string): Promise<string[]> {
  const trimmed = q.trim();
  if (!trimmed) return [];

  const qLower = trimmed.toLowerCase();
  const slugGuess = searchPhraseToSlug(trimmed);

  try {
    const rows = await prisma.productKeyword.findMany({
      where: {
        OR: [
          { name: { contains: trimmed } },
          { slug: { contains: qLower } },
          ...(slugGuess ? [{ slug: slugGuess }] : []),
        ],
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { name: true },
      take: 12,
    });
    return rows.map((r) => r.name);
  } catch {
    return [];
  }
}
