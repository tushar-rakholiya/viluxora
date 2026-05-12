import type { Collection } from "@prisma/client";

/** Normalize ordered image URLs: JSON list wins; else legacy image + hoverImage. */
export function collectionImageList(
  c: Pick<Collection, "images" | "image" | "hoverImage">
): string[] {
  const raw = c.images as unknown;
  if (Array.isArray(raw)) {
    const cleaned = raw.filter((u): u is string => typeof u === "string" && u.trim().length > 0);
    if (cleaned.length > 0) return cleaned;
  }
  return [c.image, c.hoverImage].filter((u) => typeof u === "string" && u.trim().length > 0);
}

export function syncLegacyFields(urls: string[]): { image: string; hoverImage: string } {
  const image = urls[0] ?? "";
  const hoverImage = urls[1] ?? "";
  return { image, hoverImage };
}

/** Build ordered URLs from API/admin body (multi-image list or legacy single + hover). */
export function normalizeCollectionInput(data: {
  images?: string[];
  image?: string;
  hoverImage?: string;
}): string[] {
  let urls = (data.images ?? []).map((s) => s.trim()).filter(Boolean);
  if (urls.length === 0) {
    if (data.image?.trim()) {
      urls = [data.image.trim()];
      if (data.hoverImage?.trim()) urls.push(data.hoverImage.trim());
    }
  }
  if (urls.length === 0) urls = ["/logo-viluxora.svg"];
  return urls;
}
