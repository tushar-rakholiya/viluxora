/** Build MongoDB filter from shop URL search params */
export function buildProductFilter(params: {
  category?: string | null;
  q?: string | null;
  color?: string | null;
  colors?: string | null;
  design?: string | null;
  minPrice?: string | null;
  maxPrice?: string | null;
  featured?: string | null;
}): Record<string, unknown> {
  const and: object[] = [];

  if (params.category && params.category !== "all") {
    and.push({ category: params.category });
  }

  if (params.featured === "true") {
    and.push({ featured: true });
  }

  const multi =
    params.colors?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  if (multi.length > 0) {
    and.push({ $or: multi.map((slug) => ({ colorSlugs: slug })) });
  } else if (params.color?.trim()) {
    and.push({ colorSlugs: params.color.trim() });
  }

  if (params.design?.trim()) {
    and.push({
      nailDesign: new RegExp(`^${escapeRegex(params.design.trim())}$`, "i"),
    });
  }

  if (params.q?.trim()) {
    const rx = new RegExp(params.q.trim(), "i");
    and.push({ $or: [{ name: rx }, { description: rx }] });
  }

  const min = params.minPrice ? Number(params.minPrice) : NaN;
  const max = params.maxPrice ? Number(params.maxPrice) : NaN;
  if (!Number.isNaN(min) || !Number.isNaN(max)) {
    const price: Record<string, number> = {};
    if (!Number.isNaN(min) && min >= 0) price.$gte = min;
    if (!Number.isNaN(max) && max >= 0) price.$lte = max;
    if (Object.keys(price).length) and.push({ price });
  }

  if (and.length === 0) return {};
  if (and.length === 1) return and[0] as Record<string, unknown>;
  return { $and: and };
}

export function sortFromParam(sort?: string | null): Record<string, 1 | -1> {
  switch (sort) {
    case "price-asc":
      return { price: 1 };
    case "price-desc":
      return { price: -1 };
    case "name":
      return { name: 1 };
    default:
      return { createdAt: -1 };
  }
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
