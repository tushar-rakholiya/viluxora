"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";

type Props = {
  layout: string;
  cols: string;
};

export function ShopViewControls({ layout, cols }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const push = useCallback(
    (updates: Record<string, string>) => {
      const next = new URLSearchParams(sp.toString());
      Object.entries(updates).forEach(([k, v]) => next.set(k, v));
      router.push(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [router, pathname, sp]
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => push({ layout: "list", cols: "3" })}
        className={`rounded-xl border px-2.5 py-2 text-xs font-medium shadow-sm backdrop-blur-md transition ${
          layout === "list"
            ? "border-[#FF3E6C]/25 bg-[#FF3E6C]/15 text-[#3f3558]"
            : "border-black/10 bg-white text-[#3f3558]/75 hover:bg-[#FF3E6C]/10"
        }`}
        title="List view"
        aria-label="List view"
      >
        <span className="flex flex-col gap-0.5">
          <span className="h-0.5 w-5 rounded-full bg-current" />
          <span className="h-0.5 w-5 rounded-full bg-current" />
          <span className="h-0.5 w-5 rounded-full bg-current" />
        </span>
      </button>
      <button
        type="button"
        onClick={() => push({ layout: "grid", cols: "3" })}
        className={`flex h-9 w-9 items-center justify-center rounded-xl border text-xs font-semibold shadow-sm shadow-violet-900/10 backdrop-blur-md transition ${
          layout !== "list" && cols !== "5"
            ? "border-[#FF3E6C]/25 bg-[#FF3E6C]/15 text-[#3f3558]"
            : "border-black/10 bg-white text-[#3f3558]/75 hover:bg-[#FF3E6C]/10"
        }`}
        aria-label="3 columns"
        title="3 columns"
      >
        3
      </button>
      <button
        type="button"
        onClick={() => push({ layout: "grid", cols: "5" })}
        className={`flex h-9 w-9 items-center justify-center rounded-xl border text-xs font-semibold shadow-sm shadow-violet-900/10 backdrop-blur-md transition ${
          layout !== "list" && cols === "5"
            ? "border-[#FF3E6C]/25 bg-[#FF3E6C]/15 text-[#3f3558]"
            : "border-black/10 bg-white text-[#3f3558]/75 hover:bg-[#FF3E6C]/10"
        }`}
        aria-label="5 columns"
        title="5 columns"
      >
        5
      </button>
    </div>
  );
}
