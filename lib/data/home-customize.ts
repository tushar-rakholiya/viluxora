import { prisma } from "@/lib/prisma";

export type HomeCustomizeSlideDTO = {
  id: string;
  src: string;
  alt: string;
};

export type HomeCustomizeDTO = {
  priceStarting: number;
  slides: HomeCustomizeSlideDTO[];
};

export const FALLBACK_HOME_CUSTOMIZE: HomeCustomizeDTO = {
  priceStarting: 699,
  slides: [
    {
      id: "fallback-1",
      src: "/home/customize/nails-customization-1.jpg",
      alt: "Design your dream nails — blue set",
    },
    {
      id: "fallback-2",
      src: "/home/customize/nails-customization-2.jpg",
      alt: "Design your dream nails — green set",
    },
  ],
};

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
            src: r.image.trim(),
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
