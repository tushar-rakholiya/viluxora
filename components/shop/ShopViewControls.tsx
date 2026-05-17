"use client";

import type { ShopGridView } from "@/lib/shop-view-storage";

type Props = {
  layout: ShopGridView["layout"];
  cols: ShopGridView["cols"];
  onViewChange: (v: ShopGridView) => void;
  /** Hide 5-column on mobile. */
  showFiveColumn?: boolean;
  /** Hide 3-column on mobile (list / 2 only). */
  showThreeColumn?: boolean;
};

const btn =
  "rounded-xl border text-xs font-semibold shadow-sm backdrop-blur-md transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/30";
const inactive = "border-black/10 bg-white text-[#3f3558]/75 hover:bg-[#FF3E6C]/10";
const active = "border-[#FF3E6C]/35 bg-[#FF3E6C]/18 text-[#3f3558] ring-1 ring-[#FF3E6C]/20";

export function ShopViewControls({
  layout,
  cols,
  onViewChange,
  showFiveColumn = true,
  showThreeColumn = true,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      <button
        type="button"
        onClick={() => onViewChange({ layout: "list", cols })}
        className={`${btn} px-2.5 py-2 ${layout === "list" ? active : inactive}`}
        title="List view"
        aria-label="List view"
        aria-pressed={layout === "list"}
      >
        <span className="flex flex-col gap-0.5">
          <span className="h-0.5 w-5 rounded-full bg-current" />
          <span className="h-0.5 w-5 rounded-full bg-current" />
          <span className="h-0.5 w-5 rounded-full bg-current" />
        </span>
      </button>
      <button
        type="button"
        onClick={() => onViewChange({ layout: "grid", cols: "2" })}
        className={`flex h-9 w-9 items-center justify-center ${btn} ${layout === "grid" && cols === "2" ? active : inactive}`}
        aria-label="2 columns"
        title="2 columns"
        aria-pressed={layout === "grid" && cols === "2"}
      >
        2
      </button>
      {showThreeColumn ? (
        <button
          type="button"
          onClick={() => onViewChange({ layout: "grid", cols: "3" })}
          className={`flex h-9 w-9 items-center justify-center ${btn} ${layout === "grid" && cols === "3" ? active : inactive}`}
          aria-label="3 columns"
          title="3 columns"
          aria-pressed={layout === "grid" && cols === "3"}
        >
          3
        </button>
      ) : null}
      {showFiveColumn ? (
        <button
          type="button"
          onClick={() => onViewChange({ layout: "grid", cols: "5" })}
          className={`hidden h-9 w-9 items-center justify-center md:flex ${btn} ${layout === "grid" && cols === "5" ? active : inactive}`}
          aria-label="5 columns"
          title="5 columns"
          aria-pressed={layout === "grid" && cols === "5"}
        >
          5
        </button>
      ) : null}
    </div>
  );
}
