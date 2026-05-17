"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import type { ShopOccasionRow } from "@/lib/data/shop-filters";
import { stripShopViewSearchParams } from "@/lib/shop-url";
import { useShopFilterDrawerClose } from "@/components/shop/shop-filter-ui-context";

function SectionChevron({ open }: { open: boolean }) {
  return (
    <span className="text-[#2B2B2B]/60" aria-hidden>
      {open ? "˄" : "˅"}
    </span>
  );
}

export type ColorRow = {
  _id: string;
  name: string;
  slug: string;
  hex: string;
  count: number;
};

type Props = {
  colors: ColorRow[];
  occasions?: ShopOccasionRow[];
  nailDesigns: string[];
  priceMin: number;
  priceMax: number;
  forcedCategory?: string;
  /** Narrow left rail (legacy). */
  rail?: boolean;
  /** Full-screen mobile drawer vs desktop sidebar. */
  mode?: "sidebar" | "drawer";
};

export function ShopFilters({
  colors,
  occasions = [],
  nailDesigns,
  priceMin,
  priceMax,
  forcedCategory,
  rail = false,
  mode = "sidebar",
}: Props) {
  const isDrawer = mode === "drawer";
  const closeDrawer = useShopFilterDrawerClose();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const current = useMemo(() => {
    return {
      q: sp.get("q") ?? "",
      category: forcedCategory ?? sp.get("category") ?? "all",
      color: sp.get("color") ?? "",
      colors: sp.get("colors")?.split(",").filter(Boolean) ?? [],
      occasion: sp.get("occasion") ?? "",
      design: sp.get("design") ?? "",
      minPrice: sp.get("minPrice") ?? "",
      maxPrice: sp.get("maxPrice") ?? "",
      sort: sp.get("sort") ?? "",
    };
  }, [sp, forcedCategory]);

  const push = useCallback(
    (updates: Record<string, string | undefined>) => {
      if (isDrawer) closeDrawer?.();

      const next = stripShopViewSearchParams(sp.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v === undefined || v === "") next.delete(k);
        else next.set(k, v);
      });
      if (forcedCategory) next.set("category", forcedCategory);
      const qs = next.toString();
      const href = qs ? `${pathname}?${qs}` : pathname;

      startTransition(() => {
        router.replace(href, { scroll: false });
      });
    },
    [router, pathname, sp, forcedCategory, startTransition, isDrawer, closeDrawer]
  );

  const [colorOpen, setColorOpen] = useState(true);
  const [occasionOpen, setOccasionOpen] = useState(true);
  const [designOpen, setDesignOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);

  const absMin = Math.max(0, Math.floor(priceMin));
  const absMax = Math.max(absMin, Math.ceil(priceMax));
  /** Empty query params must not become `Number("") === 0`, which wrongly clamped max to min (two "99" fields). */
  const parsedMin = current.minPrice === "" ? NaN : Number(current.minPrice);
  const parsedMax = current.maxPrice === "" ? NaN : Number(current.maxPrice);
  const initialMin = Number.isFinite(parsedMin)
    ? Math.max(absMin, Math.min(parsedMin, absMax))
    : absMin;
  const initialMax = Number.isFinite(parsedMax)
    ? Math.max(absMin, Math.min(parsedMax, absMax))
    : absMax;

  const [minV, setMinV] = useState(initialMin);
  const [maxV, setMaxV] = useState(initialMax);

  useEffect(() => {
    setMinV(initialMin);
    setMaxV(initialMax);
  }, [initialMin, initialMax]);

  function syncPrice(nextMin: number, nextMax: number) {
    const m1 = Math.max(absMin, Math.min(nextMin, absMax));
    const m2 = Math.max(absMin, Math.min(nextMax, absMax));
    const a = Math.min(m1, m2);
    const b = Math.max(m1, m2);
    setMinV(a);
    setMaxV(b);
    push({
      minPrice: a === absMin ? undefined : String(a),
      maxPrice: b === absMax ? undefined : String(b),
    });
  }

  const chipBase = isDrawer
    ? "min-h-[40px] rounded-xl border px-2.5 py-2 text-left text-sm font-medium leading-snug transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/30"
    : rail
      ? "min-h-[28px] rounded-md border px-1 py-0.5 text-left text-[9px] font-medium leading-snug transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/30 lg:min-h-[42px] lg:rounded-2xl lg:px-3 lg:py-2 lg:text-sm"
      : "min-h-[30px] rounded-lg border px-1.5 py-1 text-left text-[10px] font-medium leading-snug transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/30 sm:min-h-[34px] sm:text-[11px] lg:min-h-[42px] lg:rounded-2xl lg:px-3 lg:py-2 lg:text-sm";

  const optionGrid = isDrawer
    ? "grid grid-cols-2 gap-2 px-0.5 pt-2"
    : "flex flex-col gap-1.5 px-0.5 pt-1 sm:gap-2 sm:px-1 sm:pt-2 lg:flex-row lg:flex-wrap";
  const chipIdle = "border-[#e8e4ef] bg-white text-[#3f3558] hover:border-[#FF3E6C]/30 hover:bg-[#FFF3F8]";
  const chipActive = "border-[#FF3E6C] bg-[#FF3E6C]/14 text-[#111111] ring-1 ring-[#FF3E6C]/22 shadow-sm";

  function toggleColor(slug: string) {
    const set = new Set(current.colors);
    if (set.has(slug)) set.delete(slug);
    else set.add(slug);
    const joined = [...set].join(",");
    push({ colors: joined || undefined, color: undefined });
  }

  return (
    <div
      className={
        isDrawer
          ? `${isPending ? "opacity-80" : ""} transition-opacity duration-200`
          : `sticky top-14 max-h-[calc(100svh-4.5rem)] overflow-y-auto pr-0.5 [-ms-overflow-style:none] [scrollbar-width:none] sm:top-20 lg:top-24 lg:max-h-[calc(100svh-8rem)] lg:pr-1 [&::-webkit-scrollbar]:hidden ${isPending ? "opacity-80" : ""} transition-opacity duration-200`
      }
    >
      <div className={`space-y-2 ${isDrawer ? "space-y-4" : rail ? "lg:space-y-4" : "sm:space-y-3 lg:space-y-4"}`}>
        {!isDrawer ? (
          <p
            className={
              rail
                ? "px-0.5 text-xs font-semibold leading-tight text-[#2B2B2B] lg:vx-roboto-semibold lg:text-4xl"
                : "vx-roboto-semibold px-0.5 text-base leading-tight text-[#2B2B2B] sm:text-lg lg:px-1 lg:text-4xl"
            }
          >
            Filters
          </p>
        ) : null}
        {isPending && !isDrawer ? (
          <p
            className="vx-roboto-semibold px-0.5 pb-1 text-[10px] uppercase tracking-[0.2em] text-[#FF3E6C] sm:text-[11px]"
            aria-live="polite"
          >
            Updating results…
          </p>
        ) : null}

        <div className="border-b border-black/10 pb-2 sm:pb-3 lg:pb-4">
          <button
            type="button"
            onClick={() => setColorOpen(!colorOpen)}
            className={`flex w-full items-center justify-between gap-1 px-0.5 py-2 text-left font-semibold text-[#3f3558] sm:px-1 sm:py-2.5 lg:py-3 ${isDrawer ? "text-base" : "text-xs sm:text-sm"}`}
          >
            <span>
              {!isDrawer ? (
                <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-[#7c6aa0] sm:text-[10px] sm:tracking-[0.2em]">
                  Refine
                </span>
              ) : null}
              <span className={`block leading-tight ${isDrawer ? "text-base" : "mt-0.5"}`}>Color</span>
            </span>
            <SectionChevron open={colorOpen} />
          </button>
          {colorOpen ? (
            <div className={optionGrid}>
              {colors.length === 0 ? (
                <p className="text-xs text-[#3f3558]/55">
                  Admin: add colors under Admin → Filter colors.
                </p>
              ) : (
                colors.map((c) => {
                  const active = current.colors.includes(c.slug) || current.color === c.slug;
                  return (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => toggleColor(c.slug)}
                      aria-pressed={active}
                      className={`${chipBase} inline-flex w-full max-w-full items-center gap-1.5 sm:w-auto sm:max-w-full lg:gap-2 ${active ? chipActive : chipIdle}`}
                    >
                      <span
                        className={`h-3.5 w-3.5 shrink-0 rounded-full border-2 sm:h-4 sm:w-4 lg:h-5 lg:w-5 ${
                          active ? "border-[#FF3E6C]" : "border-black/15"
                        }`}
                        style={{ backgroundColor: c.hex }}
                        aria-hidden
                      />
                      <span className="min-w-0">
                        <span className="font-medium">{c.name}</span>{" "}
                        <span className="text-[#3f3558]/45">({c.count})</span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          ) : null}
        </div>

        {occasions.length > 0 ? (
          <div className="border-b border-black/10 pb-2 sm:pb-3 lg:pb-4">
            <button
              type="button"
              onClick={() => setOccasionOpen(!occasionOpen)}
              className="flex w-full items-center justify-between gap-1 px-0.5 py-2 text-left text-xs font-semibold text-[#3f3558] sm:px-1 sm:py-2.5 lg:py-3 lg:text-sm"
            >
              <span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-[#7c6aa0] sm:text-[10px] sm:tracking-[0.2em]">
                  Shop by
                </span>
                <span className="mt-0.5 block leading-tight">Occasion</span>
              </span>
              <SectionChevron open={occasionOpen} />
            </button>
            {occasionOpen ? (
              <div className={optionGrid}>
                {occasions.map((o) => {
                  const active = current.occasion === o.slug;
                  return (
                    <button
                      key={o.slug}
                      type="button"
                      onClick={() => push({ occasion: active ? undefined : o.slug })}
                      aria-pressed={active}
                      className={`${chipBase} inline-flex w-full max-w-full items-baseline justify-between gap-1 sm:w-auto sm:max-w-full ${active ? chipActive : chipIdle}`}
                    >
                      <span className="font-medium">{o.name}</span>
                      <span className="text-[#3f3558]/45">({o.count})</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}

        {nailDesigns.length > 0 ? (
          <div className="border-b border-black/10 pb-2 sm:pb-3 lg:pb-4">
            <button
              type="button"
              onClick={() => setDesignOpen(!designOpen)}
              className="flex w-full items-center justify-between gap-1 px-0.5 py-2 text-left text-xs font-semibold text-[#3f3558] sm:px-1 sm:py-2.5 lg:py-3 lg:text-sm"
            >
              Nail design
              <SectionChevron open={designOpen} />
            </button>
            {designOpen ? (
              <div className={optionGrid}>
                {nailDesigns.map((d) => {
                  const active = current.design === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => push({ design: active ? undefined : d })}
                      aria-pressed={active}
                      className={`${chipBase} w-full max-w-full text-center sm:w-auto ${active ? chipActive : chipIdle}`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="border-b border-black/10 pb-2 sm:pb-3 lg:pb-4">
          <button
            type="button"
            onClick={() => setPriceOpen(!priceOpen)}
            className={`flex w-full items-center justify-between gap-1 px-0.5 py-2 text-left font-semibold text-[#3f3558] sm:px-1 sm:py-2.5 lg:py-3 ${isDrawer ? "text-base" : "text-xs sm:text-sm"}`}
          >
            Price
            <SectionChevron open={priceOpen} />
          </button>
          {priceOpen ? (
            <div className="space-y-3 px-0.5 pt-2 sm:px-1 sm:pt-2">
            <div className="relative pt-1 sm:pt-2">
              <div className="h-1 w-full rounded-full bg-[#2B2B2B]/20" />
              <div
                className="pointer-events-none absolute left-0 right-0 top-[0.55rem] h-1 rounded-full bg-[#2B2B2B]"
                style={{
                  left: `${((minV - absMin) / (absMax - absMin || 1)) * 100}%`,
                  right: `${100 - ((maxV - absMin) / (absMax - absMin || 1)) * 100}%`,
                }}
              />
              <input
                type="range"
                min={absMin}
                max={absMax}
                value={minV}
                onChange={(e) => setMinV(Number(e.target.value))}
                onMouseUp={() => syncPrice(minV, maxV)}
                onTouchEnd={() => syncPrice(minV, maxV)}
                className="absolute left-0 top-0 h-8 w-full cursor-pointer appearance-none bg-transparent"
              />
              <input
                type="range"
                min={absMin}
                max={absMax}
                value={maxV}
                onChange={(e) => setMaxV(Number(e.target.value))}
                onMouseUp={() => syncPrice(minV, maxV)}
                onTouchEnd={() => syncPrice(minV, maxV)}
                className="absolute left-0 top-0 h-8 w-full cursor-pointer appearance-none bg-transparent"
              />
            </div>

            <div className={`grid grid-cols-2 gap-3 pt-1 ${isDrawer ? "" : "lg:hidden"}`}>
              <label className="block text-[11px] font-medium text-[#3f3558]/70">
                Min price
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2.5">
                  <span className="text-sm text-[#3f3558]">₹</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={minV}
                    min={absMin}
                    max={absMax}
                    onChange={(e) => setMinV(Number(e.target.value || absMin))}
                    onBlur={() => syncPrice(minV, maxV)}
                    className="w-full min-w-[4.5rem] bg-transparent text-right text-base font-medium tabular-nums text-[#3f3558] focus:outline-none"
                  />
                </div>
              </label>
              <label className="block text-[11px] font-medium text-[#3f3558]/70">
                Max price
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2.5">
                  <span className="text-sm text-[#3f3558]">₹</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={maxV}
                    min={absMin}
                    max={absMax}
                    onChange={(e) => setMaxV(Number(e.target.value || absMax))}
                    onBlur={() => syncPrice(minV, maxV)}
                    className="w-full min-w-[4.5rem] bg-transparent text-right text-base font-medium tabular-nums text-[#3f3558] focus:outline-none"
                  />
                </div>
              </label>
            </div>

            <div className={`${isDrawer ? "hidden" : "hidden lg:grid"} grid-cols-[1fr_auto_1fr] items-center gap-3 pt-2`}>
              <div className="flex items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3 py-2 text-[#3f3558]">
                <span className="text-sm">₹</span>
                <input
                  type="number"
                  value={minV}
                  min={absMin}
                  max={absMax}
                  onChange={(e) => setMinV(Number(e.target.value || absMin))}
                  onBlur={() => syncPrice(minV, maxV)}
                  className="w-full min-w-0 bg-transparent text-right text-sm focus:outline-none"
                />
              </div>
              <span className="text-center text-sm text-[#3f3558]/70">To</span>
              <div className="flex items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3 py-2 text-[#3f3558]">
                <span className="text-sm">₹</span>
                <input
                  type="number"
                  value={maxV}
                  min={absMin}
                  max={absMax}
                  onChange={(e) => setMaxV(Number(e.target.value || absMax))}
                  onBlur={() => syncPrice(minV, maxV)}
                  className="w-full min-w-0 bg-transparent text-right text-sm focus:outline-none"
                />
              </div>
            </div>

            <p className={`leading-snug text-[#3f3558]/55 ${isDrawer ? "text-xs" : "text-[9px] sm:text-[10px]"}`}>
              Inventory range: ₹{absMin} – ₹{absMax}
            </p>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => {
            if (isDrawer) closeDrawer?.();
            if (forcedCategory) {
              startTransition(() => {
                router.replace(`${pathname}?category=${encodeURIComponent(forcedCategory)}`, {
                  scroll: false,
                });
              });
            } else {
              startTransition(() => {
                router.replace(pathname, { scroll: false });
              });
            }
          }}
          className={`w-full rounded-lg border border-black/10 bg-white font-medium text-[#5b5470] transition hover:bg-black/[0.03] sm:rounded-xl ${isDrawer ? "py-3 text-sm" : "py-2 text-xs sm:py-2.5 sm:text-sm"}`}
        >
          Clear all filters
        </button>
      </div>
    </div>
  );
}
