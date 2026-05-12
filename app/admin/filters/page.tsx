import { prisma } from "@/lib/prisma";
import { FiltersAdminClient, type AdminColorRow } from "@/components/admin/FiltersAdminClient";

export default async function AdminFiltersPage() {
  let initialColors: AdminColorRow[] = [];
  try {
    const docs = await prisma.colorOption.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    initialColors = docs.map((d) => ({
      _id: d.id,
      name: d.name,
      slug: d.slug,
      hex: d.hex,
      sortOrder: d.sortOrder,
      active: d.active,
    }));
  } catch {
    /* DB unavailable — client still shows empty table */
  }

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Shop colour filters
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-white/60">
        Define colour swatches for the storefront sidebar. On each product, tick which colours apply — the shop
        filter counts update automatically.
      </p>
      <FiltersAdminClient initialColors={initialColors} />
    </div>
  );
}
