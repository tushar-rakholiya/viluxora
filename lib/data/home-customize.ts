import { normalizeAdminImageUrl } from "@/lib/admin-image-url";
import { prisma } from "@/lib/prisma";
import {
  FALLBACK_HOME_CUSTOMIZE,
  type HomeCustomizeDTO,
} from "@/lib/data/home-customize-constants";

function mapSlideSrc(image: string) {
  return normalizeAdminImageUrl(image.trim());
}

export type { HomeCustomizeDTO, HomeCustomizeSlideDTO } from "@/lib/data/home-customize-constants";
export { FALLBACK_HOME_CUSTOMIZE };

export async function getHomeCustomize(): Promise<HomeCustomizeDTO> {
  try {
    const [settings, rows] = await Promise.all([
      prisma.homeCustomizeSetting.findUnique({ where: { id: "main" } }),
      prisma.homeCustomizeSlide.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
    ]);

    const slides =
      rows.length > 0
        ? rows.map((r) => ({
            id: r.id,
            src: mapSlideSrc(r.image),
            alt: (r.alt ?? "").trim() || "Custom press-on nails",
          }))
        : FALLBACK_HOME_CUSTOMIZE.slides;

    const priceStarting =
      settings?.priceStarting != null && settings.priceStarting >= 0
        ? settings.priceStarting
        : FALLBACK_HOME_CUSTOMIZE.priceStarting;

    return { priceStarting, slides };
  } catch {
    return FALLBACK_HOME_CUSTOMIZE;
  }
}
