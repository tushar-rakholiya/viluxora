"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { ShopProductGridReveal } from "@/components/shop/ShopProductGridReveal";
import { ShopSort } from "@/components/shop/ShopSort";
import { ShopViewControls } from "@/components/shop/ShopViewControls";
import type { ProductCardProduct } from "@/components/shop/ProductCard";
import { readShopGridView, writeShopGridView, type ShopGridView } from "@/lib/shop-view-storage";
import { stripShopViewSearchParams } from "@/lib/shop-url";

const defaultView: ShopGridView = { layout: "grid", cols: "3" };

function parseCols(v: string | null): ShopGridView["cols"] {
  if (v === "2" || v === "4" || v === "5") return v;
  return "3";
}

/**
 * Owns sort toolbar + grid/list view. View mode is client + sessionStorage so switching layout/columns is instant (no RSC refetch).
 */
export function ShopProductAreaClient({
  products,
  currentSort,
  emptyMessage = "No products match. Add inventory in Admin → Products, or relax filters.",
}: {
  products: ProductCardProduct[];
  currentSort: string;
  emptyMessage?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useRef(false);
  const [view, setView] = useState<ShopGridView>(defaultView);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
    const urlLayout = params.get("layout");
    const urlCols = params.get("cols");
    let next: ShopGridView;
    if (urlLayout === "list" || urlCols) {
      next = {
        layout: urlLayout === "list" ? "list" : "grid",
        cols: parseCols(urlCols),
      };
      writeShopGridView(next);
      const cleaned = stripShopViewSearchParams(params.toString());
      const qs = cleaned.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    } else {
      next = readShopGridView() ?? defaultView;
    }
    setView(next);
  }, [pathname, router]);

  const onViewChange = useCallback((v: ShopGridView) => {
    setView(v);
    writeShopGridView(v);
  }, []);

  return (
    <>
      <div className="vx-glass-saas mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl px-4 py-3 shadow-md shadow-violet-900/8 sm:px-5">
        <ShopSort currentSort={currentSort} />
        <div className="flex flex-wrap items-center gap-4">
          <ShopViewControls layout={view.layout} cols={view.cols} onViewChange={onViewChange} />
          <p className="text-sm font-medium text-[#3f3558]/60">{products.length} products</p>
        </div>
      </div>

      {products.length === 0 ? (
        <GlassPanel className="p-10 text-center text-[#3f3558]/70">{emptyMessage}</GlassPanel>
      ) : (
        <div className="bg-white p-0">
          <ShopProductGridReveal products={products} layout={view.layout} cols={view.cols} />
        </div>
      )}
    </>
  );
}
