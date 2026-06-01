"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { LUX_EASE_OUT } from "@/lib/motion-presets";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { ShopProductGridReveal } from "@/components/shop/ShopProductGridReveal";
import { ShopSort } from "@/components/shop/ShopSort";
import { ShopViewControls } from "@/components/shop/ShopViewControls";
import type { ProductCardProduct } from "@/components/shop/ProductCard";
import { readShopGridView, writeShopGridView, type ShopGridView } from "@/lib/shop-view-storage";
import { stripShopViewSearchParams } from "@/lib/shop-url";
import { clampShopGridViewForMobile } from "@/lib/shop-grid";
import { useIsMobileViewport } from "@/lib/use-mobile-viewport";
import { useShopFilterMobileToolbar } from "@/components/shop/shop-filter-ui-context";

const defaultView: ShopGridView = { layout: "grid", cols: "2" };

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
  const isMobile = useIsMobileViewport();
  const mobileFilterToolbar = useShopFilterMobileToolbar();
  const reduce = useReducedMotion();

  const displayView = useMemo(
    () => (isMobile ? clampShopGridViewForMobile(view) : view),
    [isMobile, view]
  );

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
      <motion.div
        className="vx-glass-saas mb-3 flex flex-col gap-3 rounded-2xl px-3 py-3 shadow-md shadow-violet-900/8 sm:mb-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:rounded-3xl sm:px-5"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: LUX_EASE_OUT }}
      >
        <div className="flex w-full min-w-0 flex-wrap items-end justify-between gap-3 sm:w-auto sm:items-center">
          <ShopSort currentSort={currentSort} className="min-w-0 flex-1 sm:w-auto" />
          {mobileFilterToolbar}
        </div>
        <div className="flex w-full min-w-0 items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-4">
          <ShopViewControls
            layout={displayView.layout}
            cols={displayView.cols}
            onViewChange={onViewChange}
            showFiveColumn={!isMobile}
            showThreeColumn={!isMobile}
          />
          <p className="shrink-0 text-xs font-medium text-[#3f3558]/60 sm:text-sm">
            {products.length} products
          </p>
        </div>
      </motion.div>

      {products.length === 0 ? (
        <GlassPanel className="p-6 text-center text-sm text-[#3f3558]/70 sm:p-10 sm:text-base">
          {emptyMessage}
        </GlassPanel>
      ) : (
        <div className="min-w-0 bg-white p-0">
          <ShopProductGridReveal
            products={products}
            layout={displayView.layout}
            cols={displayView.cols}
            isMobile={isMobile}
          />
        </div>
      )}
    </>
  );
}
