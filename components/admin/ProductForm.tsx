"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { normalizeAdminImageUrl } from "@/lib/admin-image-url";
import {
  mergeShapeOptions,
  mergeSizeOptions,
  NAIL_SHAPES,
  NAIL_SIZES,
  removedVariantOptions,
} from "@/lib/nail-variants";
import { slugify } from "@/lib/slug";

type ColorOpt = { _id: string; name: string; slug: string; hex: string; active: boolean };
type OccasionOpt = { _id: string; name: string; slug: string };

export type ProductFormInitial = {
  name: string;
  slug?: string;
  price: number;
  images: string[];
  description: string;
  category: string;
  colorSlugs: string[];
  occasionSlugs?: string[];
  keywordSlugs?: string[];
  typeSlugs?: string[];
  enabledShapes?: string[];
  enabledSizes?: string[];
  excludedShapeSlugs?: string[];
  excludedSizeSlugs?: string[];
  extraShapes?: string[];
  extraSizes?: string[];
  relatedProductIds?: string[];
  careContent?: string;
  longLastingContent?: string;
  /** Legacy: used only to pre-fill “It Is Long Lasting” when `longLastingContent` is empty */
  faqContent?: string;
  reusableAccordionContent?: string;
  shippingContent?: string;
  prepaidOfferText?: string;
  highlightCod?: boolean;
  highlightReusableChip?: boolean;
  highlightPrepaidLine?: boolean;
  highlightEasyReplace?: boolean;
  highlightFreeDelivery?: boolean;
  highlightSalonQuality?: boolean;
};

type Props = {
  productId?: string;
  initial?: ProductFormInitial;
};

const ADMIN_PRODUCT_TEMPLATE_KEY = "viluxora-admin-product-template";

type StoredProductTemplate = {
  description?: string;
  category?: string;
  careContent?: string;
  longLastingContent?: string;
  reusableAccordionContent?: string;
  shippingContent?: string;
  prepaidOfferText?: string;
  extraShapesText?: string;
  extraSizesText?: string;
  enabledShapes?: string[];
  enabledSizes?: string[];
  removedShapeSlugs?: string[];
  removedSizeSlugs?: string[];
  relatedIdsText?: string;
  highlightCod?: boolean;
  highlightReusableChip?: boolean;
  highlightPrepaidLine?: boolean;
  highlightEasyReplace?: boolean;
  highlightFreeDelivery?: boolean;
  highlightSalonQuality?: boolean;
};

function computeRemovedSlugs(
  mergeFn: (extras: string[]) => { slug: string }[],
  extras: string[],
  enabled: string[] | undefined,
): Set<string> {
  const merged = mergeFn(extras);
  if (!enabled || enabled.length === 0) return new Set<string>();
  const enabledSet = new Set(enabled);
  return new Set(merged.filter((o) => !enabledSet.has(o.slug)).map((o) => o.slug));
}

function packEnabled(selected: string[], allSlugs: string[]): string[] {
  if (allSlugs.length === 0) return [];
  const ok =
    selected.length === allSlugs.length && allSlugs.every((s) => selected.includes(s));
  return ok ? [] : selected.filter((s) => allSlugs.includes(s));
}

const DEFAULT_SHAPE_SLUGS = new Set<string>(NAIL_SHAPES.map((s) => s.slug));
const DEFAULT_SIZE_SLUGS = new Set<string>(NAIL_SIZES.map((s) => s.slug));

function readStoredTemplate(): StoredProductTemplate | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ADMIN_PRODUCT_TEMPLATE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredProductTemplate;
  } catch {
    return null;
  }
}

function initialCatalogSlugs(
  mergeFn: (extras: string[]) => { slug: string }[],
  extras: string[],
  excluded: string[] | undefined,
): string[] {
  const ex = new Set(excluded ?? []);
  return mergeFn(extras)
    .filter((o) => !ex.has(o.slug))
    .map((o) => o.slug);
}

function formatApiFieldErrors(payload: {
  error?: unknown;
  fieldErrors?: Record<string, string[] | undefined>;
}): string | null {
  let raw = payload.fieldErrors;
  if (
    !raw &&
    payload.error &&
    typeof payload.error === "object" &&
    !Array.isArray(payload.error) &&
    payload.error !== null
  ) {
    const vals = Object.values(payload.error as Record<string, unknown>);
    if (vals.some((v) => Array.isArray(v))) {
      raw = payload.error as Record<string, string[] | undefined>;
    }
  }
  if (!raw || typeof raw !== "object") return null;
  const parts = Object.entries(raw).flatMap(([key, vals]) =>
    Array.isArray(vals) && vals.length ? [`${key}: ${vals.join(", ")}`] : []
  );
  return parts.length > 0 ? parts.join(" ") : null;
}

export function ProductForm({ productId, initial }: Props) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [price, setPrice] = useState(initial?.price ?? 99);
  const [mainImageUrl, setMainImageUrl] = useState(() => (initial?.images?.[0] ?? "").trim());
  const [hoverImageUrl, setHoverImageUrl] = useState(() => {
    const imgs = initial?.images ?? [];
    return imgs.length > 1 ? (imgs[1] ?? "").trim() : "";
  });
  const [galleryImageUrls, setGalleryImageUrls] = useState<string[]>(() => {
    const imgs = initial?.images ?? [];
    return imgs.slice(2).map((s) => s.trim()).filter(Boolean);
  });
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? "Press-On Nails");
  const [colorSlugs, setColorSlugs] = useState<string[]>(initial?.colorSlugs ?? []);
  const [occasionSlugs, setOccasionSlugs] = useState<string[]>(initial?.occasionSlugs ?? []);
  const [keywordSlugs, setKeywordSlugs] = useState<string[]>(initial?.keywordSlugs ?? []);
  const [typeSlugs, setTypeSlugs] = useState<string[]>(initial?.typeSlugs ?? []);
  const [keywordSearch, setKeywordSearch] = useState("");
  const [colors, setColors] = useState<ColorOpt[]>([]);
  const [occasions, setOccasions] = useState<OccasionOpt[]>([]);
  const [keywords, setKeywords] = useState<OccasionOpt[]>([]);
  const [types, setTypes] = useState<OccasionOpt[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [extraShapesText, setExtraShapesText] = useState(
    () => (initial?.extraShapes ?? []).join("\n")
  );
  const [extraSizesText, setExtraSizesText] = useState(
    () => (initial?.extraSizes ?? []).join("\n")
  );

  const [removedShapeSlugs, setRemovedShapeSlugs] = useState<Set<string>>(() => {
    if (initial?.excludedShapeSlugs?.length) return new Set(initial.excludedShapeSlugs);
    return computeRemovedSlugs(
      (extras) => mergeShapeOptions(extras),
      initial?.extraShapes ?? [],
      initial?.enabledShapes,
    );
  });

  const [removedSizeSlugs, setRemovedSizeSlugs] = useState<Set<string>>(() => {
    if (initial?.excludedSizeSlugs?.length) return new Set(initial.excludedSizeSlugs);
    return computeRemovedSlugs(
      (extras) => mergeSizeOptions(extras),
      initial?.extraSizes ?? [],
      initial?.enabledSizes,
    );
  });

  const shapeExtraLines = useMemo(
    () =>
      extraShapesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    [extraShapesText],
  );

  const sizeExtraLines = useMemo(
    () =>
      extraSizesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    [extraSizesText],
  );

  const shapeOpts = useMemo(() => {
    return mergeShapeOptions(shapeExtraLines).filter((o) => !removedShapeSlugs.has(o.slug));
  }, [shapeExtraLines, removedShapeSlugs]);

  const sizeOpts = useMemo(() => {
    return mergeSizeOptions(sizeExtraLines).filter((o) => !removedSizeSlugs.has(o.slug));
  }, [sizeExtraLines, removedSizeSlugs]);

  const addableShapes = useMemo(
    () => removedVariantOptions(removedShapeSlugs, shapeExtraLines, "shape"),
    [removedShapeSlugs, shapeExtraLines],
  );

  const addableSizes = useMemo(
    () => removedVariantOptions(removedSizeSlugs, sizeExtraLines, "size"),
    [removedSizeSlugs, sizeExtraLines],
  );

  const prevShapeCatalogRef = useRef<string[]>([]);
  const prevSizeCatalogRef = useRef<string[]>([]);
  const templateAppliedRef = useRef(false);

  const [enabledShapes, setEnabledShapes] = useState<string[]>(() => {
    const catalog = initialCatalogSlugs(
      mergeShapeOptions,
      initial?.extraShapes ?? [],
      initial?.excludedShapeSlugs,
    );
    const en = initial?.enabledShapes ?? [];
    if (catalog.length === 0 && !initial) return NAIL_SHAPES.map((s) => s.slug);
    if (en.length === 0) return catalog;
    return en.filter((s) => catalog.includes(s));
  });

  const [enabledSizes, setEnabledSizes] = useState<string[]>(() => {
    const catalog = initialCatalogSlugs(
      mergeSizeOptions,
      initial?.extraSizes ?? [],
      initial?.excludedSizeSlugs,
    );
    const en = initial?.enabledSizes ?? [];
    if (catalog.length === 0 && !initial) return NAIL_SIZES.map((s) => s.slug);
    if (en.length === 0) return catalog;
    return en.filter((s) => catalog.includes(s));
  });

  useEffect(() => {
    const catalogSlugs = shapeOpts.map((o) => o.slug);
    const prev = prevShapeCatalogRef.current;
    const added = catalogSlugs.filter((s) => !prev.includes(s));
    prevShapeCatalogRef.current = catalogSlugs;

    setEnabledShapes((prevEnabled) => {
      let next = prevEnabled.filter((s) => catalogSlugs.includes(s));
      for (const s of added) {
        if (!next.includes(s)) next.push(s);
      }
      return next;
    });
  }, [shapeOpts]);

  useEffect(() => {
    const catalogSlugs = sizeOpts.map((o) => o.slug);
    const prev = prevSizeCatalogRef.current;
    const added = catalogSlugs.filter((s) => !prev.includes(s));
    prevSizeCatalogRef.current = catalogSlugs;

    setEnabledSizes((prevEnabled) => {
      let next = prevEnabled.filter((s) => catalogSlugs.includes(s));
      for (const s of added) {
        if (!next.includes(s)) next.push(s);
      }
      return next;
    });
  }, [sizeOpts]);

  const [relatedIdsText, setRelatedIdsText] = useState(
    () => (initial?.relatedProductIds ?? []).join("\n")
  );
  const [careContent, setCareContent] = useState(initial?.careContent ?? "");
  const [longLastingContent, setLongLastingContent] = useState(
    () => (initial?.longLastingContent ?? initial?.faqContent ?? "").trim() || ""
  );
  const [reusableAccordionContent, setReusableAccordionContent] = useState(
    initial?.reusableAccordionContent ?? ""
  );
  const [shippingContent, setShippingContent] = useState(initial?.shippingContent ?? "");
  const [prepaidOfferText, setPrepaidOfferText] = useState(
    initial?.prepaidOfferText ?? "ON PREPAID ORDER 100₹ OFF"
  );

  const [highlightCod, setHighlightCod] = useState(initial?.highlightCod ?? true);
  const [highlightReusableChip, setHighlightReusableChip] = useState(
    initial?.highlightReusableChip ?? true
  );
  const [highlightPrepaidLine, setHighlightPrepaidLine] = useState(
    initial?.highlightPrepaidLine ?? true
  );
  const [highlightEasyReplace, setHighlightEasyReplace] = useState(
    initial?.highlightEasyReplace ?? true
  );
  const [highlightFreeDelivery, setHighlightFreeDelivery] = useState(
    initial?.highlightFreeDelivery ?? true
  );
  const [highlightSalonQuality, setHighlightSalonQuality] = useState(
    initial?.highlightSalonQuality ?? true
  );

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/color-options?all=1");
        const data = (await res.json()) as { colors?: ColorOpt[] };
        if (res.ok && data.colors) {
          setColors(data.colors);
        }
      } catch {
        /* optional */
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [occRes, kwRes, typeRes] = await Promise.all([
          fetch("/api/occasions"),
          fetch("/api/product-keywords"),
          fetch("/api/product-types"),
        ]);
        const occData = (await occRes.json()) as { occasions?: OccasionOpt[] };
        const kwData = (await kwRes.json()) as { keywords?: OccasionOpt[] };
        const typeData = (await typeRes.json()) as { types?: OccasionOpt[] };
        const mapRow = (o: OccasionOpt & { id?: string }) => ({
          _id: String(o._id || o.id || ""),
          name: o.name,
          slug: o.slug,
        });
        if (occRes.ok && occData.occasions) setOccasions(occData.occasions.map(mapRow));
        if (kwRes.ok && kwData.keywords) setKeywords(kwData.keywords.map(mapRow));
        if (typeRes.ok && typeData.types) setTypes(typeData.types.map(mapRow));
      } catch {
        /* optional */
      }
    })();
  }, []);

  useEffect(() => {
    if (productId || templateAppliedRef.current) return;
    templateAppliedRef.current = true;
    const t = readStoredTemplate();
    if (!t) return;
    if (typeof t.description === "string") setDescription(t.description);
    if (typeof t.category === "string") setCategory(t.category);
    if (typeof t.careContent === "string") setCareContent(t.careContent);
    if (typeof t.longLastingContent === "string") setLongLastingContent(t.longLastingContent);
    if (typeof t.reusableAccordionContent === "string")
      setReusableAccordionContent(t.reusableAccordionContent);
    if (typeof t.shippingContent === "string") setShippingContent(t.shippingContent);
    if (typeof t.prepaidOfferText === "string") setPrepaidOfferText(t.prepaidOfferText);
    if (typeof t.extraShapesText === "string") setExtraShapesText(t.extraShapesText);
    if (typeof t.extraSizesText === "string") setExtraSizesText(t.extraSizesText);
    if (typeof t.relatedIdsText === "string") setRelatedIdsText(t.relatedIdsText);
    if (Array.isArray(t.removedShapeSlugs)) setRemovedShapeSlugs(new Set(t.removedShapeSlugs));
    if (Array.isArray(t.removedSizeSlugs)) setRemovedSizeSlugs(new Set(t.removedSizeSlugs));
    if (Array.isArray(t.enabledShapes)) setEnabledShapes(t.enabledShapes);
    if (Array.isArray(t.enabledSizes)) setEnabledSizes(t.enabledSizes);
    if (typeof t.highlightCod === "boolean") setHighlightCod(t.highlightCod);
    if (typeof t.highlightReusableChip === "boolean") setHighlightReusableChip(t.highlightReusableChip);
    if (typeof t.highlightPrepaidLine === "boolean") setHighlightPrepaidLine(t.highlightPrepaidLine);
    if (typeof t.highlightEasyReplace === "boolean") setHighlightEasyReplace(t.highlightEasyReplace);
    if (typeof t.highlightFreeDelivery === "boolean") setHighlightFreeDelivery(t.highlightFreeDelivery);
    if (typeof t.highlightSalonQuality === "boolean") setHighlightSalonQuality(t.highlightSalonQuality);
  }, [productId]);

  function toggleSlug(slug: string) {
    setColorSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function toggleOccasionSlug(slug: string) {
    setOccasionSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function toggleKeywordSlug(slug: string) {
    setKeywordSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function toggleTypeSlug(slug: string) {
    setTypeSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  const filteredKeywords = useMemo(() => {
    const q = keywordSearch.trim().toLowerCase();
    if (!q) return keywords;
    return keywords.filter(
      (k) => k.name.toLowerCase().includes(q) || k.slug.toLowerCase().includes(q)
    );
  }, [keywords, keywordSearch]);

  function toggleShape(slug: string) {
    setEnabledShapes((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function toggleSize(slug: string) {
    setEnabledSizes((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function removeShapeOption(opt: { slug: string; label: string }) {
    setRemovedShapeSlugs((prev) => new Set(prev).add(opt.slug));
    if (!DEFAULT_SHAPE_SLUGS.has(opt.slug)) {
      setExtraShapesText((prev) =>
        prev
          .split("\n")
          .filter((line) => {
            const t = line.trim();
            if (!t) return false;
            return slugify(t) !== opt.slug && t !== opt.label;
          })
          .join("\n"),
      );
    }
  }

  function removeSizeOption(opt: { slug: string; label: string }) {
    setRemovedSizeSlugs((prev) => new Set(prev).add(opt.slug));
    if (!DEFAULT_SIZE_SLUGS.has(opt.slug)) {
      setExtraSizesText((prev) =>
        prev
          .split("\n")
          .filter((line) => {
            const t = line.trim();
            if (!t) return false;
            return slugify(t) !== opt.slug && t !== opt.label;
          })
          .join("\n"),
      );
    }
  }

  function restoreShape(slug: string) {
    setRemovedShapeSlugs((prev) => {
      const next = new Set(prev);
      next.delete(slug);
      return next;
    });
    setEnabledShapes((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
  }

  function restoreSize(slug: string) {
    setRemovedSizeSlugs((prev) => {
      const next = new Set(prev);
      next.delete(slug);
      return next;
    });
    setEnabledSizes((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
  }

  function persistProductTemplate() {
    try {
      const tmpl: StoredProductTemplate = {
        description,
        category,
        careContent,
        longLastingContent,
        reusableAccordionContent,
        shippingContent,
        prepaidOfferText,
        extraShapesText,
        extraSizesText,
        enabledShapes,
        enabledSizes,
        removedShapeSlugs: [...removedShapeSlugs],
        removedSizeSlugs: [...removedSizeSlugs],
        relatedIdsText,
        highlightCod,
        highlightReusableChip,
        highlightPrepaidLine,
        highlightEasyReplace,
        highlightFreeDelivery,
        highlightSalonQuality,
      };
      localStorage.setItem(ADMIN_PRODUCT_TEMPLATE_KEY, JSON.stringify(tmpl));
    } catch {
      /* ignore */
    }
  }

  function addGalleryRow() {
    setGalleryImageUrls((prev) => [...prev, ""]);
  }

  function updateGalleryRow(idx: number, val: string) {
    setGalleryImageUrls((prev) => prev.map((v, i) => (i === idx ? val : v)));
  }

  function removeGalleryRow(idx: number) {
    setGalleryImageUrls((prev) => prev.filter((_, i) => i !== idx));
  }

  function moveGalleryRow(idx: number, dir: -1 | 1) {
    setGalleryImageUrls((prev) => {
      const next = [...prev];
      const to = idx + dir;
      if (to < 0 || to >= next.length) return prev;
      const a = next[idx]!;
      next[idx] = next[to]!;
      next[to] = a;
      return next;
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const main = normalizeAdminImageUrl(mainImageUrl);
    const hover = normalizeAdminImageUrl(hoverImageUrl);
    const tail = galleryImageUrls.map((s) => normalizeAdminImageUrl(s)).filter(Boolean);
    const images = [main, hover, ...tail].filter(Boolean);

    const allShapeSlugs = shapeOpts.map((o) => o.slug);
    const allSizeSlugs = sizeOpts.map((o) => o.slug);
    const shapePayload = packEnabled(enabledShapes, allShapeSlugs);
    const sizePayload = packEnabled(enabledSizes, allSizeSlugs);

    const relatedProductIds = relatedIdsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const extraShapes = extraShapesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const extraSizes = extraSizesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const priceNum = Number(price);
    const safePrice = Number.isFinite(priceNum) && priceNum > 0 ? priceNum : 99;
    const safeName = name.trim() || "New product";

    setLoading(true);
    try {
      const body: Record<string, unknown> = {
        name: safeName,
        ...(slug.trim() ? { slug: slug.trim() } : {}),
        price: safePrice,
        images,
        description,
        category,
        colorSlugs,
        occasionSlugs,
        keywordSlugs,
        typeSlugs,
        enabledShapes: shapePayload,
        enabledSizes: sizePayload,
        excludedShapeSlugs: [...removedShapeSlugs],
        excludedSizeSlugs: [...removedSizeSlugs],
        extraShapes,
        extraSizes,
        relatedProductIds,
        careContent: careContent.trim(),
        longLastingContent: longLastingContent.trim(),
        reusableAccordionContent: reusableAccordionContent.trim(),
        shippingContent: shippingContent.trim(),
        prepaidOfferText: prepaidOfferText.trim(),
        highlightCod,
        highlightReusableChip,
        highlightPrepaidLine,
        highlightEasyReplace,
        highlightFreeDelivery,
        highlightSalonQuality,
      };

      const url = productId ? `/api/products/${productId}` : "/api/products";
      const method = productId ? "PUT" : "POST";

      let res: Response;
      try {
        res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Could not reach the server. Is the dev server running?";
        setError(msg);
        return;
      }

      let payload: { error?: unknown; fieldErrors?: Record<string, string[] | undefined> };
      try {
        payload = (await res.json()) as typeof payload;
      } catch {
        setError(
          `Save failed (HTTP ${res.status}). The server did not return JSON — often a DB crash or wrong URL.`
        );
        return;
      }

      if (!res.ok) {
        const fromFields = formatApiFieldErrors(payload);
        setError(
          fromFields ??
            (typeof payload.error === "string"
              ? payload.error
              : `Save failed (${res.status}).`)
        );
        return;
      }

      if (!productId) {
        persistProductTemplate();
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error while saving.");
    } finally {
      setLoading(false);
    }
  }

  const inactiveNote =
    colors.length === 0 ? (
      <p className="text-xs text-amber-300/90">
        No colours in{" "}
        <a href="/admin/filters" className="underline">
          Filters
        </a>
        . Add colours there first, or save without colour tags.
      </p>
    ) : null;

  return (
    <GlassPanel className="border-white/15 p-6">
      <p className="mb-4 text-xs leading-relaxed text-white/55">
        Product page content is driven by these fields: gallery URLs (main, hover, then extra hover /
        gallery), variant shapes and sizes, shop filters (category + colours), highlights, accordions,
        and related product IDs for &quot;You might also like&quot;. Empty price defaults to ₹99; empty
        name becomes &quot;New product&quot;. When you <strong className="text-white/80">create</strong> a
        product, its shapes, sizes, and text fields are saved as a template for the next new product only —
        existing products are never changed.
      </p>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm text-white/80">
          Name <span className="font-normal text-white/45">(optional)</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New product"
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
          />
        </label>
        <label className="block text-sm text-white/80">
          Slug (optional — auto from name)
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
          />
        </label>
        <label className="block text-sm text-white/80">
          Price (INR) <span className="font-normal text-white/45">(optional — defaults to 99)</span>
          <input
            type="number"
            min={1}
            step={1}
            value={price > 0 ? price : ""}
            onChange={(e) => {
              const v = e.target.value;
              setPrice(v === "" ? 0 : Number(v));
            }}
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
          />
        </label>
        <label className="block text-sm text-white/80">
          Category <span className="font-normal text-white/45">(shop filter)</span>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
            placeholder="Press-On Nails"
          />
        </label>

        <label className="block text-sm text-white/80">
          Images <span className="font-normal text-white/45">(URLs — main, hover, then extras)</span>
          <span className="mt-1 block text-xs font-normal text-white/45">
            <strong className="text-white/70">Main</strong> is the default image.{" "}
            <strong className="text-white/70">Hover</strong> is the second URL (card hover).{" "}
            <strong className="text-white/70">Additional URLs</strong> are extra hover / gallery images on
            the product page.
          </span>
          <div className="mt-2 space-y-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-white/55">Main image URL</div>
              <input
                type="text"
                value={mainImageUrl}
                onChange={(e) => setMainImageUrl(e.target.value)}
                placeholder="https://…/main.jpg"
                className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 font-mono text-sm text-white"
              />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-white/55">
                Hover image URL <span className="font-normal text-white/45">(optional)</span>
              </div>
              <input
                type="text"
                value={hoverImageUrl}
                onChange={(e) => setHoverImageUrl(e.target.value)}
                placeholder="https://…/hover.jpg"
                className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 font-mono text-sm text-white"
              />
            </div>
            <div className="rounded-xl border border-white/15 bg-black/15 p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-white/55">
                  More image URLs (hover / gallery)
                </div>
                <button
                  type="button"
                  onClick={addGalleryRow}
                  className="rounded-lg border border-white/15 bg-black/20 px-3 py-1.5 text-xs font-semibold text-white/85 transition hover:bg-black/30"
                >
                  + Add URL
                </button>
              </div>
              {galleryImageUrls.length === 0 ? (
                <p className="mt-2 text-xs text-white/45">No extra URLs yet.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {galleryImageUrls.map((val, i) => (
                    <div
                      key={`gallery-${i}`}
                      className="flex flex-col gap-2 rounded-xl border border-white/10 bg-black/10 p-3 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
                          Image #{i + 3}
                        </div>
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => updateGalleryRow(i, e.target.value)}
                          placeholder="https://…"
                          className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-3 py-2 font-mono text-sm text-white"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => moveGalleryRow(i, -1)}
                          className="rounded-lg border border-white/15 bg-black/20 px-3 py-2 text-xs font-semibold text-white/80 transition hover:bg-black/30"
                          aria-label="Move up"
                          title="Move up"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveGalleryRow(i, 1)}
                          className="rounded-lg border border-white/15 bg-black/20 px-3 py-2 text-xs font-semibold text-white/80 transition hover:bg-black/30"
                          aria-label="Move down"
                          title="Move down"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => removeGalleryRow(i)}
                          className="rounded-lg border border-white/15 bg-black/20 px-3 py-2 text-xs font-semibold text-white/80 transition hover:bg-black/30"
                          aria-label="Remove"
                          title="Remove"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </label>

        <div className="rounded-xl border border-white/15 bg-black/15 p-4">
          <p className="text-sm font-medium text-white/90">Nail shapes</p>
          <p className="mt-1 text-xs text-white/50">
            One custom label per line. Remove moves a shape to “Add shape back”. Uncheck hides on the storefront.
            New products only copy the last created product — saved products stay unchanged.
          </p>
          <textarea
            rows={3}
            value={extraShapesText}
            onChange={(e) => setExtraShapesText(e.target.value)}
            className="mt-2 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 font-mono text-sm text-white"
            placeholder="Almond&#10;Custom shape"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {shapeOpts.map((o) => (
              <div
                key={o.slug}
                className="flex items-stretch overflow-hidden rounded-lg border border-white/20 bg-black/20"
              >
                <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-white/90">
                  <input
                    type="checkbox"
                    checked={enabledShapes.includes(o.slug)}
                    onChange={() => toggleShape(o.slug)}
                    className="rounded border-white/30"
                  />
                  {o.label}
                </label>
                <button
                  type="button"
                  onClick={() => removeShapeOption(o)}
                  className="border-l border-white/15 px-2.5 py-2 text-xs font-semibold text-white/55 transition hover:bg-red-500/20 hover:text-red-200"
                  aria-label={`Remove ${o.label}`}
                  title="Remove shape"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          {addableShapes.length > 0 ? (
            <label className="mt-3 block text-xs text-white/55">
              Add shape back
              <select
                defaultValue=""
                onChange={(e) => {
                  const slug = e.target.value;
                  if (slug) restoreShape(slug);
                  e.target.value = "";
                }}
                className="mt-1 block w-full max-w-xs rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-sm text-white"
              >
                <option value="">Choose shape…</option>
                {addableShapes.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>

        <div className="rounded-xl border border-white/15 bg-black/15 p-4">
          <p className="text-sm font-medium text-white/90">Nail sizes</p>
          <p className="mt-1 text-xs text-white/50">
            Optional extra sizes, one per line. Remove deletes a size from this product.
          </p>
          <textarea
            rows={2}
            value={extraSizesText}
            onChange={(e) => setExtraSizesText(e.target.value)}
            className="mt-2 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 font-mono text-sm text-white"
            placeholder="Optional extra sizes, one per line"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {sizeOpts.map((o) => (
              <div
                key={o.slug}
                className="flex items-stretch overflow-hidden rounded-lg border border-white/20 bg-black/20"
              >
                <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-white/90">
                  <input
                    type="checkbox"
                    checked={enabledSizes.includes(o.slug)}
                    onChange={() => toggleSize(o.slug)}
                    className="rounded border-white/30"
                  />
                  {o.label}
                </label>
                <button
                  type="button"
                  onClick={() => removeSizeOption(o)}
                  className="border-l border-white/15 px-2.5 py-2 text-xs font-semibold text-white/55 transition hover:bg-red-500/20 hover:text-red-200"
                  aria-label={`Remove ${o.label}`}
                  title="Remove size"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          {addableSizes.length > 0 ? (
            <label className="mt-3 block text-xs text-white/55">
              Add size back
              <select
                defaultValue=""
                onChange={(e) => {
                  const slug = e.target.value;
                  if (slug) restoreSize(slug);
                  e.target.value = "";
                }}
                className="mt-1 block w-full max-w-xs rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-sm text-white"
              >
                <option value="">Choose size…</option>
                {addableSizes.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>

        <div className="rounded-xl border border-white/15 bg-black/15 p-4">
          <p className="text-sm font-medium text-white/90">Highlight row (product page)</p>
          <p className="mt-1 text-xs text-white/50">Toggle items shown in the bordered highlights box.</p>
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-white/90">
            <input
              type="checkbox"
              checked={highlightCod}
              onChange={(e) => setHighlightCod(e.target.checked)}
              className="rounded border-white/30"
            />
            COD Available
          </label>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-white/90">
            <input
              type="checkbox"
              checked={highlightReusableChip}
              onChange={(e) => setHighlightReusableChip(e.target.checked)}
              className="rounded border-white/30"
            />
            Reusable (chip)
          </label>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-white/90">
            <input
              type="checkbox"
              checked={highlightPrepaidLine}
              onChange={(e) => setHighlightPrepaidLine(e.target.checked)}
              className="rounded border-white/30"
            />
            Prepaid offer line
          </label>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-white/90">
            <input
              type="checkbox"
              checked={highlightEasyReplace}
              onChange={(e) => setHighlightEasyReplace(e.target.checked)}
              className="rounded border-white/30"
            />
            Easy Replacement
          </label>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-white/90">
            <input
              type="checkbox"
              checked={highlightFreeDelivery}
              onChange={(e) => setHighlightFreeDelivery(e.target.checked)}
              className="rounded border-white/30"
            />
            Free Delivery
          </label>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-white/90">
            <input
              type="checkbox"
              checked={highlightSalonQuality}
              onChange={(e) => setHighlightSalonQuality(e.target.checked)}
              className="rounded border-white/30"
            />
            Salon Quality
          </label>
          <label className="mt-4 block text-sm text-white/80">
            Prepaid offer text <span className="font-normal text-white/45">(line in highlights)</span>
            <input
              value={prepaidOfferText}
              onChange={(e) => setPrepaidOfferText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
              placeholder="ON PREPAID ORDER 100₹ OFF"
            />
          </label>
        </div>

        <label className="block text-sm text-white/80">
          Related product IDs — &quot;You might also like&quot; (one per line)
          <textarea
            rows={3}
            value={relatedIdsText}
            onChange={(e) => setRelatedIdsText(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 font-mono text-sm text-white"
            placeholder="cuid…"
          />
        </label>

        <label className="block text-sm text-white/80">
          Product description <span className="font-normal text-white/45">(accordion)</span>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
          />
        </label>
        <label className="block text-sm text-white/80">
          Nail care instruction <span className="font-normal text-white/45">(accordion)</span>
          <textarea
            rows={3}
            value={careContent}
            onChange={(e) => setCareContent(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
          />
        </label>
        <label className="block text-sm text-white/80">
          It is long lasting <span className="font-normal text-white/45">(accordion)</span>
          <textarea
            rows={3}
            value={longLastingContent}
            onChange={(e) => setLongLastingContent(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
          />
        </label>
        <label className="block text-sm text-white/80">
          Reusable <span className="font-normal text-white/45">(accordion)</span>
          <textarea
            rows={3}
            value={reusableAccordionContent}
            onChange={(e) => setReusableAccordionContent(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
          />
        </label>
        <label className="block text-sm text-white/80">
          Shipping and delivery <span className="font-normal text-white/45">(accordion)</span>
          <textarea
            rows={3}
            value={shippingContent}
            onChange={(e) => setShippingContent(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
          />
        </label>

        <div className="rounded-xl border border-white/15 bg-black/15 p-4">
          <p className="text-sm font-medium text-white/90">Colours</p>
          <p className="mt-1 text-xs text-white/50">Shop filters — managed under Admin → Filters.</p>
          {inactiveNote}
          <div className="mt-3 flex flex-wrap gap-3">
            {colors.map((c) => (
              <label
                key={c._id}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-sm text-white/90"
              >
                <input
                  type="checkbox"
                  checked={colorSlugs.includes(c.slug)}
                  onChange={() => toggleSlug(c.slug)}
                  className="rounded border-white/30"
                />
                <span
                  className="inline-block h-5 w-5 rounded-full border border-white/30 shadow-inner"
                  style={{ backgroundColor: c.hex }}
                  aria-hidden
                />
                {c.name}
                {!c.active ? (
                  <span className="text-xs text-white/40"> (inactive)</span>
                ) : null}
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/15 bg-black/15 p-4">
          <p className="text-sm font-medium text-white/90">Occasions</p>
          <p className="mt-1 text-xs text-white/50">
            Shop filters — create names under{" "}
            <a href="/admin/occasions" className="underline">
              Occasion filters
            </a>
            .
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            {occasions.length === 0 ? (
              <p className="text-xs text-amber-300/90">
                No occasions yet — add them under Admin → Occasion filters.
              </p>
            ) : (
              occasions.map((o) => (
                <label
                  key={o._id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-sm text-white/90"
                >
                  <input
                    type="checkbox"
                    checked={occasionSlugs.includes(o.slug)}
                    onChange={() => toggleOccasionSlug(o.slug)}
                    className="rounded border-white/30"
                  />
                  {o.name}
                </label>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-white/15 bg-black/15 p-4">
          <p className="text-sm font-medium text-white/90">Search keywords</p>
          <p className="mt-1 text-xs text-white/50">
            Aliases for storefront search (not shop filters). Example: tag &quot;black beast&quot; on product
            &quot;Corent Nail&quot; so shoppers find it when they search that phrase. Create keywords under{" "}
            <a href="/admin/keywords" className="underline">
              Search keywords
            </a>
            .
          </p>
          <input
            type="search"
            value={keywordSearch}
            onChange={(e) => setKeywordSearch(e.target.value)}
            placeholder="Search keywords…"
            className="mt-3 block w-full max-w-md rounded-xl border border-white/20 bg-black/20 px-3 py-2 text-sm text-white"
          />
          <div className="mt-3 flex flex-wrap gap-3">
            {keywords.length === 0 ? (
              <p className="text-xs text-amber-300/90">No search keywords yet — add them under Admin → Search keywords.</p>
            ) : filteredKeywords.length === 0 ? (
              <p className="text-xs text-white/50">No keywords match your search.</p>
            ) : (
              filteredKeywords.map((k) => (
                <label
                  key={k._id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-sm text-white/90"
                >
                  <input
                    type="checkbox"
                    checked={keywordSlugs.includes(k.slug)}
                    onChange={() => toggleKeywordSlug(k.slug)}
                    className="rounded border-white/30"
                  />
                  {k.name}
                </label>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-white/15 bg-black/15 p-4">
          <p className="text-sm font-medium text-white/90">Type</p>
          <p className="mt-1 text-xs text-white/50">
            Shop type filter — create under{" "}
            <a href="/admin/types" className="underline">
              Type filters
            </a>
            .
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            {types.length === 0 ? (
              <p className="text-xs text-amber-300/90">No types yet — add them under Admin → Type filters.</p>
            ) : (
              types.map((t) => (
                <label
                  key={t._id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-sm text-white/90"
                >
                  <input
                    type="checkbox"
                    checked={typeSlugs.includes(t.slug)}
                    onChange={() => toggleTypeSlug(t.slug)}
                    className="rounded border-white/30"
                  />
                  {t.name}
                </label>
              ))
            )}
          </div>
        </div>

        {error ? <p className="text-sm text-red-400">{error}</p> : null}

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-gradient-to-r from-[#B76E79] to-[#c98d96] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Saving…" : productId ? "Update product" : "Create product"}
        </button>
      </form>
    </GlassPanel>
  );
}
