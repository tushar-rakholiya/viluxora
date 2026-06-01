import { prisma } from "@/lib/prisma";
import {
  HomeCustomizeAdminClient,
  type AdminCustomizeInitial,
} from "@/components/admin/HomeCustomizeAdminClient";
import { FALLBACK_HOME_CUSTOMIZE } from "@/lib/data/home-customize-constants";

export const dynamic = "force-dynamic";

export default async function AdminCustomizeNailsPage() {
  let initial: AdminCustomizeInitial = {
    priceStarting: FALLBACK_HOME_CUSTOMIZE.priceStarting,
    slides: FALLBACK_HOME_CUSTOMIZE.slides.map((s) => ({
      id: s.id,
      image: s.src,
      alt: s.alt,
    })),
  };

  try {
    const [settings, rows] = await Promise.all([
      prisma.homeCustomizeSetting.findUnique({ where: { id: "main" } }),
      prisma.homeCustomizeSlide.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
    ]);

    if (rows.length > 0) {
      initial = {
        priceStarting: settings?.priceStarting ?? FALLBACK_HOME_CUSTOMIZE.priceStarting,
        slides: rows.map((r) => ({
          id: r.id,
          image: r.image,
          alt: r.alt,
        })),
      };
    } else if (settings?.priceStarting != null) {
      initial.priceStarting = settings.priceStarting;
    }
  } catch {
    /* use fallbacks */
  }

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Customize nails (home)
      </h1>
      <p className="mt-2 text-sm text-white/60">
        Home — &ldquo;Design Your Dream Nails&rdquo; image carousel &amp; starting price
      </p>
      <HomeCustomizeAdminClient initial={initial} />
    </div>
  );
}
