"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import type { ShopOccasionRow } from "@/lib/data/shop-filters";
import { stripShopViewSearchParams } from "@/lib/shop-url";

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
};

export function ShopFilters({
  colors,
  occasions = [],
  nailDesigns,
  priceMin,
  priceMax,
  forcedCategory,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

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
      const next = stripShopViewSearchParams(sp.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v === undefined || v === "") next.delete(k);
        else next.set(k, v);
      });
      if (forcedCategory) next.set("category", forcedCategory);
      router.push(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [router, pathname, sp, forcedCategory]
  );

  const [colorOpen, setColorOpen] = useState(true);
  const [occasionOpen, setOccasionOpen] = useState(true);
  const [designOpen, setDesignOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);

  const parsedMin = Number(current.minPrice);
  const parsedMax = Number(current.maxPrice);
  const absMin = Math.max(0, Math.floor(priceMin));
  const absMax = Math.max(absMin, Math.ceil(priceMax));
  const initialMin = Number.isFinite(parsedMin) ? Math.max(absMin, Math.min(parsedMin, absMax)) : absMin;
  const initialMax = Number.isFinite(parsedMax) ? Math.max(absMin, Math.min(parsedMax, absMax)) : absMax;

  const [minV, setMinV] = useState(initialMin);
  const [maxV, setMaxV] = useState(initialMax);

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

  function SectionChevron({ open }: { open: boolean }) {
    return (
      <span className="text-[#2B2B2B]/60" aria-hidden>
        {open ? "˄" : "˅"}
      </span>
    );
  }

  const chipBase =
    "min-h-[42px] rounded-2xl border px-3 py-2 text-left text-sm font-medium transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/30";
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
    <div className="sticky top-24 max-h-[calc(100svh-8rem)] overflow-y-auto pr-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="space-y-4">
        <p className="px-1 font-[family-name:var(--font-display)] text-4xl font-semibold text-[#2B2B2B]">
          Filters
        </p>

        <div className="border-b border-black/10 pb-4">
          <button
            type="button"
            onClick={() => setColorOpen(!colorOpen)}
            className="flex w-full items-center justify-between px-1 py-3 text-left text-sm font-semibold text-[#3f3558]"
          >
            <span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7c6aa0]">
                Refine
              </span>
              <span className="mt-0.5 block">Color</span>
            </span>
            <SectionChevron open={colorOpen} />
          </button>
          {colorOpen ? (
            <div className="flex flex-wrap gap-2 px-1 pt-2">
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
                      className={`${chipBase} inline-flex max-w-full items-center gap-2 ${active ? chipActive : chipIdle}`}
                    >
                      <span
                        className={`h-5 w-5 shrink-0 rounded-full border-2 ${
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
          <div className="border-b border-black/10 pb-4">
            <button
              type="button"
              onClick={() => setOccasionOpen(!occasionOpen)}
              className="flex w-full items-center justify-between px-1 py-3 text-left text-sm font-semibold text-[#3f3558]"
            >
              <span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7c6aa0]">
                  Shop by
                </span>
                <span className="mt-0.5 block">Occasion</span>
              </span>
              <SectionChevron open={occasionOpen} />
            </button>
            {occasionOpen ? (
              <div className="flex flex-wrap gap-2 px-1 pt-2">
                {occasions.map((o) => {
                  const active = current.occasion === o.slug;
                  return (
                    <button
                      key={o.slug}
                      type="button"
                      onClick={() => push({ occasion: active ? undefined : o.slug })}
                      aria-pressed={active}
                      className={`${chipBase} inline-flex max-w-full items-baseline gap-1 ${active ? chipActive : chipIdle}`}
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
          <div className="border-b border-black/10 pb-4">
            <button
              type="button"
              onClick={() => setDesignOpen(!designOpen)}
              className="flex w-full items-center justify-between px-1 py-3 text-left text-sm font-semibold text-[#3f3558]"
            >
              Nail design
              <SectionChevron open={designOpen} />
            </button>
            {designOpen ? (
              <div className="flex flex-wrap gap-2 px-1 pt-2">
                {nailDesigns.map((d) => {
                  const active = current.design === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => push({ design: active ? undefined : d })}
                      aria-pressed={active}
                      className={`${chipBase} max-w-full ${active ? chipActive : chipIdle}`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="border-b border-black/10 pb-4">
          <button
            type="button"
            onClick={() => setPriceOpen(!priceOpen)}
            className="flex w-full items-center justify-between px-1 py-3 text-left text-sm font-semibold text-[#3f3558]"
          >
            Price
            <SectionChevron open={priceOpen} />
          </button>
          {priceOpen ? (
            <div className="space-y-3 px-1 pt-2">
            <div className="relative pt-2">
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

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 pt-2">
              <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2 text-[#3f3558]">
                <span className="text-sm">₹</span>
                <input
                  type="number"
                  value={minV}
                  min={absMin}
                  max={absMax}
                  onChange={(e) => setMinV(Number(e.target.value || absMin))}
                  onBlur={() => syncPrice(minV, maxV)}
                  className="w-full bg-transparent text-right text-sm focus:outline-none"
                />
              </div>
              <span className="text-sm text-[#3f3558]/70">To</span>
              <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2 text-[#3f3558]">
                <span className="text-sm">₹</span>
                <input
                  type="number"
                  value={maxV}
                  min={absMin}
                  max={absMax}
                  onChange={(e) => setMaxV(Number(e.target.value || absMax))}
                  onBlur={() => syncPrice(minV, maxV)}
                  className="w-full bg-transparent text-right text-sm focus:outline-none"
                />
              </div>
            </div>

            <p className="text-[10px] text-[#3f3558]/45">
              Range in inventory: ₹{Math.round(priceMin)} – ₹{Math.round(priceMax)}
            </p>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => {
            if (forcedCategory) {
              router.push(`${pathname}?category=${encodeURIComponent(forcedCategory)}`);
            } else {
              router.push(pathname);
            }
          }}
          className="w-full rounded-xl border border-black/10 bg-white py-2.5 text-sm font-medium text-[#5b5470] transition hover:bg-black/[0.03]"
        >
          Clear all filters
        </button>
      </div>
    </div>
  );
}
