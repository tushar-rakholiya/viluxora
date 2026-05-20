import { prisma } from "@/lib/prisma";
import { TaxonomyFiltersAdminClient, type TaxonomyRow } from "@/components/admin/TaxonomyFiltersAdminClient";

export default async function AdminKeywordsPage() {
  let initialRows: TaxonomyRow[] = [];
  try {
    const docs = await prisma.productKeyword.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    initialRows = docs.map((d) => ({
      _id: d.id,
      name: d.name,
      slug: d.slug,
      sortOrder: d.sortOrder,
    }));
  } catch {
    /* DB unavailable */
  }

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Product keywords
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-white/60">
        Create searchable keywords (names, numbers, or phrases). Tag products on the product edit screen;
        shoppers find them via shop search and the keyword filter.
      </p>
      <TaxonomyFiltersAdminClient
        initialRows={initialRows}
        apiBase="/api/product-keywords"
        listKey="keyword"
        singular="keyword"
        addLabel="Add keyword"
        productsHint="Examples: glitter, bridal, B1G1, set of 10 — any label you want shoppers to search by."
      />
    </div>
  );
}
