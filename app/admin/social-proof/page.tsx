import { prisma } from "@/lib/prisma";
import { HomeSocialTilesAdminClient, type AdminHomeSocialTile } from "@/components/admin/HomeSocialTilesAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminSocialProofPage() {
  let rows: Awaited<ReturnType<typeof prisma.homeSocialTile.findMany>> = [];
  try {
    rows = await prisma.homeSocialTile.findMany({ orderBy: { slot: "asc" } });
  } catch {
    rows = [];
  }

  const initial: AdminHomeSocialTile[] = rows.map((r) => ({
    slot: r.slot,
    image: r.image,
    alt: r.alt,
  }));

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Home social tiles
      </h1>
      <p className="mt-2 text-sm text-white/60">Home — &ldquo;The Vi.Luxora Edit&rdquo; (4 images)</p>
      <HomeSocialTilesAdminClient initial={initial} />
    </div>
  );
}

