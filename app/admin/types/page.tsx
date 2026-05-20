import { prisma } from "@/lib/prisma";
import { TaxonomyFiltersAdminClient, type TaxonomyRow } from "@/components/admin/TaxonomyFiltersAdminClient";

export default async function AdminTypesPage() {
  let initialRows: TaxonomyRow[] = [];
  try {
    const docs = await prisma.productType.findMany({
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
        Product types
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-white/60">
        Define product types (e.g. French, Glitter, Ombre). Tag products on the product edit screen; shoppers
        filter the shop and collections by type.
      </p>
      <TaxonomyFiltersAdminClient
        initialRows={initialRows}
        apiBase="/api/product-types"
        listKey="type"
        singular="type"
        addLabel="Add type"
        productsHint="Types appear in shop filter points alongside colour and occasion — same workflow as other filters."
      />
    </div>
  );
}
