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
