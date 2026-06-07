import type { ClientProduct } from "@/lib/serialize";
import {
  isSlugEnabled,
  productShapeOptions,
  productSizeOptions,
} from "@/lib/nail-variants";

/** First in-stock shape/size for quick-add (cards, list). */
export function defaultNailSelections(p: ClientProduct): {
  nailShape?: string;
  nailSize?: string;
} {
  const shapes = productShapeOptions(p.extraShapes ?? [], p.excludedShapeSlugs ?? []);
  const sizes = productSizeOptions(p.extraSizes ?? [], p.excludedSizeSlugs ?? []);
  const enSh = p.enabledShapes ?? [];
  const enSz = p.enabledSizes ?? [];

  const nailShape = shapes.find((s) =>
    isSlugEnabled(enSh, s.slug)
  )?.slug;

  const nailSize = sizes.find((s) =>
    isSlugEnabled(enSz, s.slug)
  )?.slug;

  return { nailShape, nailSize };
}
