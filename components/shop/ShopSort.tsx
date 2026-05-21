"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTransition } from "react";
import { stripShopViewSearchParams } from "@/lib/shop-url";

export function ShopSort({
  currentSort,
  className = "",
}: {
  currentSort: string;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [isPending, startTransition] = useTransition();

  return (
    <label
      className={`flex min-w-0 flex-row items-center gap-2 text-sm text-[#3f3558]/75 sm:gap-2.5 ${isPending ? "opacity-70" : ""} transition-opacity ${className}`}
    >
      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7c6aa0] sm:text-xs sm:tracking-[0.18em]">
        Sort
      </span>
      <select
        value={currentSort}
        onChange={(e) => {
          startTransition(() => {
            const next = stripShopViewSearchParams(sp.toString());
            const v = e.target.value;
            if (v) next.set("sort", v);
            else next.delete("sort");
            const qs = next.toString();
            router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
          });
        }}
        className="w-full min-w-0 max-w-full rounded-xl border border-white/55 bg-white/45 px-3 py-2 text-sm text-[#3f3558] shadow-sm backdrop-blur-md focus:border-[#FF3E6C]/30 focus:outline-none focus:ring-2 focus:ring-[#FF3E6C]/10 sm:w-auto"
      >
        <option value="">Newest</option>
        <option value="price-asc">Price, low to high</option>
        <option value="price-desc">Price, high to low</option>
        <option value="name">Name A–Z</option>
      </select>
    </label>
  );
}
