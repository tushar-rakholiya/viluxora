import { prisma } from "@/lib/prisma";
import { OffersAdminClient } from "@/components/admin/OffersAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminOffersPage() {
  let rows: Awaited<ReturnType<typeof prisma.offer.findMany>> = [];
  try {
    rows = await prisma.offer.findMany({
      orderBy: [{ placement: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
    });
  } catch {
    rows = [];
  }

  const initial = rows.map((o) => ({
    id: o.id,
    placement: o.placement as "TOP" | "SECONDARY",
    text: o.text,
    href: o.href ?? "",
    enabled: o.enabled,
    sortOrder: o.sortOrder,
  }));

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">Offers</h1>
      <p className="mt-2 text-sm text-white/60">Storefront — announcement bars</p>
      <OffersAdminClient initial={initial} />
    </div>
  );
}

