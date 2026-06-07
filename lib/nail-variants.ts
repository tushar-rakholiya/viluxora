import { slugify } from "@/lib/slug";

export const NAIL_SHAPES = [
  { slug: "almond", label: "Almond" },
  { slug: "square-oval", label: "Square Oval" },
  { slug: "round", label: "Round" },
  { slug: "stiletto", label: "Stiletto" },
  { slug: "coffin", label: "Coffin" },
  { slug: "oval", label: "Oval" },
  { slug: "square", label: "Square" },
] as const;

export const NAIL_SIZES = [
  { slug: "xs", label: "XS" },
  { slug: "s", label: "S" },
  { slug: "m", label: "M" },
  { slug: "l", label: "L" },
] as const;

export type VariantOpt = { slug: string; label: string };

export function mergeShapeOptions(extraLabels: string[]): VariantOpt[] {
  const map = new Map<string, VariantOpt>();
  for (const s of NAIL_SHAPES) {
    map.set(s.slug, { slug: s.slug, label: s.label });
  }
  for (const raw of extraLabels) {
    const label = raw.trim();
    if (!label) continue;
    const slug = slugify(label);
    if (!slug) continue;
    if (!map.has(slug)) map.set(slug, { slug, label });
  }
  return Array.from(map.values());
}

export function mergeSizeOptions(extraLabels: string[]): VariantOpt[] {
  const map = new Map<string, VariantOpt>();
  for (const s of NAIL_SIZES) {
    map.set(s.slug, { slug: s.slug, label: s.label });
  }
  for (const raw of extraLabels) {
    const label = raw.trim();
    if (!label) continue;
    const slug = slugify(label);
    if (!slug) continue;
    if (!map.has(slug)) map.set(slug, { slug, label });
  }
  return Array.from(map.values());
}

/** Empty enabled list means all options from merged catalog are available. */
export function isSlugEnabled(enabledSlugs: string[], slug: string): boolean {
  if (enabledSlugs.length === 0) return true;
  return enabledSlugs.includes(slug);
}

/** Storefront: only options the admin enabled for this product. */
export function enabledVariantOptions(opts: VariantOpt[], enabledSlugs: string[]): VariantOpt[] {
  return opts.filter((o) => isSlugEnabled(enabledSlugs, o.slug));
}

/** Product catalog minus shapes/sizes the admin removed for this product. */
export function productVariantCatalog(
  mergeFn: (extras: string[]) => VariantOpt[],
  extras: string[],
  excludedSlugs: string[],
): VariantOpt[] {
  const excluded = new Set(excludedSlugs);
  return mergeFn(extras).filter((o) => !excluded.has(o.slug));
}

export function productShapeOptions(extraLabels: string[], excludedSlugs: string[]): VariantOpt[] {
  return productVariantCatalog(mergeShapeOptions, extraLabels, excludedSlugs);
}

export function productSizeOptions(extraLabels: string[], excludedSlugs: string[]): VariantOpt[] {
  return productVariantCatalog(mergeSizeOptions, extraLabels, excludedSlugs);
}

/** Labels for shapes/sizes in the “add back” pool (defaults + custom). */
export function removedVariantOptions(
  removedSlugs: Iterable<string>,
  extraLabels: string[],
  kind: "shape" | "size",
): VariantOpt[] {
  const labelMap = new Map<string, string>();
  const defaults = kind === "shape" ? NAIL_SHAPES : NAIL_SIZES;
  const mergeFn = kind === "shape" ? mergeShapeOptions : mergeSizeOptions;
  for (const d of defaults) labelMap.set(d.slug, d.label);
  for (const o of mergeFn(extraLabels)) labelMap.set(o.slug, o.label);
  return [...removedSlugs]
    .map((slug) => ({ slug, label: labelMap.get(slug) ?? slug }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function defaultFeatureLabels(): string[] {
  return [
    "For all nail types",
    "2 Week Wear",
    "Strong + Non-Toxic Glue",
    "Apply in < 10Min",
    "Reusable",
    "Salon Quality",
  ];
}
