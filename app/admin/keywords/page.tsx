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
        Search keywords
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-white/60">
        Search aliases for the storefront — not sidebar filters. Example: product name is &quot;Corent Nail&quot; but
        shoppers search &quot;black beast&quot;: create keyword &quot;black beast&quot;, then tag that product on the
        product edit screen. Header search and shop search will show the product when someone types the alias.
      </p>
      <TaxonomyFiltersAdminClient
        initialRows={initialRows}
        apiBase="/api/product-keywords"
        listKey="keyword"
        singular="keyword"
        addLabel="Add search keyword"
        productsHint='Example: alias "black beast" on product "Corent Nail" — shoppers type black beast in search.'
      />
    </div>
  );
}
