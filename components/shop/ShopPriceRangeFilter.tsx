"use client";

type Props = {
  absMin: number;
  absMax: number;
  minV: number;
  maxV: number;
  setMinV: (n: number) => void;
  setMaxV: (n: number) => void;
  onCommit: (min: number, max: number) => void;
  /** Larger touch targets + inputs for mobile drawer */
  variant?: "drawer" | "default";
};

export function ShopPriceRangeFilter({
  absMin,
  absMax,
  minV,
  maxV,
  setMinV,
  setMaxV,
  onCommit,
  variant = "default",
}: Props) {
  const isDrawer = variant === "drawer";
  const span = absMax - absMin || 1;
  const fillLeft = ((minV - absMin) / span) * 100;
  const fillRight = 100 - ((maxV - absMin) / span) * 100;

  const thumbClass =
    "vx-price-range-thumb pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-white bg-[#FF3E6C] shadow-[0_2px_8px_rgba(255,62,108,0.35)] sm:h-[18px] sm:w-[18px]";

  const inputBoxClass = isDrawer
    ? "flex min-h-[48px] items-center gap-2 rounded-2xl border border-black/12 bg-white px-4 py-3 shadow-sm"
    : "flex items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3 py-2 text-[#3f3558]";

  const inputClass = isDrawer
    ? "w-full min-w-0 bg-transparent text-left text-lg font-medium tabular-nums text-[#3f3558] focus:outline-none"
    : "w-full min-w-0 bg-transparent text-right text-sm focus:outline-none";

  return (
    <div className={`space-y-4 ${isDrawer ? "pb-6" : "space-y-3"}`}>
      <div className={isDrawer ? "relative px-0.5 pb-1 pt-3" : "relative pt-1 sm:pt-2"}>
        <div className="h-1.5 w-full rounded-full bg-[#2B2B2B]/15" />
        <div
          className="pointer-events-none absolute left-0 top-[calc(50%+0.125rem)] h-1.5 -translate-y-1/2 rounded-full bg-[#2B2B2B]"
          style={{ left: `${fillLeft}%`, right: `${fillRight}%` }}
        />
        <span
          className={thumbClass}
          style={{ left: `calc(${fillLeft}% - 8px)` }}
          aria-hidden
        />
        <span
          className={thumbClass}
          style={{ left: `calc(${100 - fillRight}% - 8px)` }}
          aria-hidden
        />
        <input
          type="range"
          min={absMin}
          max={absMax}
          value={minV}
          onChange={(e) => setMinV(Number(e.target.value))}
          onMouseUp={() => onCommit(minV, maxV)}
          onTouchEnd={() => onCommit(minV, maxV)}
          className="vx-price-range-input absolute left-0 top-0 z-10 h-10 w-full cursor-pointer appearance-none bg-transparent"
          aria-label="Minimum price"
        />
        <input
          type="range"
          min={absMin}
          max={absMax}
          value={maxV}
          onChange={(e) => setMaxV(Number(e.target.value))}
          onMouseUp={() => onCommit(minV, maxV)}
          onTouchEnd={() => onCommit(minV, maxV)}
          className="vx-price-range-input absolute left-0 top-0 z-10 h-10 w-full cursor-pointer appearance-none bg-transparent"
          aria-label="Maximum price"
        />
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <label className="min-w-0">
          <span className="sr-only">Minimum price</span>
          <div className={inputBoxClass}>
            <span className={`shrink-0 text-[#3f3558] ${isDrawer ? "text-base" : "text-sm"}`}>₹</span>
            <input
              type="number"
              inputMode="numeric"
              value={minV}
              min={absMin}
              max={absMax}
              onChange={(e) => setMinV(Number(e.target.value || absMin))}
              onBlur={() => onCommit(minV, maxV)}
              className={inputClass}
            />
          </div>
        </label>
        <span className={`shrink-0 text-[#3f3558]/60 ${isDrawer ? "text-sm" : "text-sm"}`}>To</span>
        <label className="min-w-0">
          <span className="sr-only">Maximum price</span>
          <div className={inputBoxClass}>
            <span className={`shrink-0 text-[#3f3558] ${isDrawer ? "text-base" : "text-sm"}`}>₹</span>
            <input
              type="number"
              inputMode="numeric"
              value={maxV}
              min={absMin}
              max={absMax}
              onChange={(e) => setMaxV(Number(e.target.value || absMax))}
              onBlur={() => onCommit(minV, maxV)}
              className={inputClass}
            />
          </div>
        </label>
      </div>

      <p className={`leading-snug text-[#3f3558]/55 ${isDrawer ? "text-xs" : "text-[9px] sm:text-[10px]"}`}>
        Inventory range: ₹{absMin.toLocaleString("en-IN")} – ₹{absMax.toLocaleString("en-IN")}
      </p>
    </div>
  );
}
