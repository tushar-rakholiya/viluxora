import { normalizeAdminImageUrl } from "@/lib/admin-image-url";

/** Coerce DB/admin image JSON into displayable URL strings. */
export function normalizeProductImages(images: unknown): string[] {
  if (!Array.isArray(images)) return [];
  const out: string[] = [];
  for (const item of images) {
    let raw = "";
    if (typeof item === "string") raw = item;
    else if (item && typeof item === "object" && "url" in item) {
      raw = String((item as { url: unknown }).url);
    } else if (item != null) {
      raw = String(item);
    }
    const url = normalizeAdminImageUrl(raw);
    if (url) out.push(url);
  }
  return out;
}

export function isProductImageUnoptimized(src: string) {
  return src.startsWith("http") || src.startsWith("/");
}
