import type { Product } from "@prisma/client";
import {
  isSlugEnabled,
  productShapeOptions,
  productSizeOptions,
} from "@/lib/nail-variants";

export function validateCartVariants(
  product: Product,
  nailShape: string | undefined,
  nailSize: string | undefined
): { ok: true } | { ok: false; error: string } {
  const extraSh = (product.extraShapes as unknown as string[]) ?? [];
  const extraSz = (product.extraSizes as unknown as string[]) ?? [];
  const excludedSh = (product.excludedShapeSlugs as unknown as string[]) ?? [];
  const excludedSz = (product.excludedSizeSlugs as unknown as string[]) ?? [];
  const shapes = productShapeOptions(extraSh, excludedSh);
  const sizes = productSizeOptions(extraSz, excludedSz);

  const enSh = (product.enabledShapes as unknown as string[]) ?? [];
  const enSz = (product.enabledSizes as unknown as string[]) ?? [];

  const shapeSlugs = shapes.map((s) => s.slug);
  const sizeSlugs = sizes.map((s) => s.slug);

  if (shapes.length > 0) {
    const s = nailShape?.trim();
    if (!s) return { ok: false, error: "Nail shape is required for this product." };
    if (!shapeSlugs.includes(s)) return { ok: false, error: "Invalid nail shape." };
    if (!isSlugEnabled(enSh, s)) {
      return { ok: false, error: "Selected nail shape is unavailable." };
    }
  }

  if (sizes.length > 0) {
    const z = nailSize?.trim();
    if (!z) return { ok: false, error: "Size is required for this product." };
    if (!sizeSlugs.includes(z)) return { ok: false, error: "Invalid size." };
    if (!isSlugEnabled(enSz, z)) {
      return { ok: false, error: "Selected size is unavailable." };
    }
  }

  return { ok: true };
}
