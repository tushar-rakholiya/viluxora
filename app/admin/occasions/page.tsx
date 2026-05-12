import { prisma } from "@/lib/prisma";
import { OccasionsAdminClient, type AdminOccasionRow } from "@/components/admin/OccasionsAdminClient";

export default async function AdminOccasionsPage() {
  let initialRows: AdminOccasionRow[] = [];
  try {
    const docs = await prisma.occasion.findMany({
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
        Occasion filters
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-white/60">
        Define occasions (Wedding, Festive, Party, …). Shoppers filter the product list by occasion; tag each
        product with one or more occasions on the product edit screen.
      </p>
      <OccasionsAdminClient initialRows={initialRows} />
    </div>
  );
}
