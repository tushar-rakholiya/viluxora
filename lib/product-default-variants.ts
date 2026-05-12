import type { ClientProduct } from "@/lib/serialize";
import {
  isSlugEnabled,
  mergeShapeOptions,
  mergeSizeOptions,
} from "@/lib/nail-variants";

/** First in-stock shape/size for quick-add (cards, list). */
export function defaultNailSelections(p: ClientProduct): {
  nailShape?: string;
  nailSize?: string;
} {
  const shapes = mergeShapeOptions(p.extraShapes ?? []);
  const sizes = mergeSizeOptions(p.extraSizes ?? []);
  const enSh = p.enabledShapes ?? [];
  const enSz = p.enabledSizes ?? [];

  const nailShape = shapes.find((s) =>
    isSlugEnabled(enSh, s.slug, shapes.map((x) => x.slug))
  )?.slug;

  const nailSize = sizes.find((s) =>
    isSlugEnabled(enSz, s.slug, sizes.map((x) => x.slug))
  )?.slug;

  return { nailShape, nailSize };
}
