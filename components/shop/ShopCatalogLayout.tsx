"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { ShopFilterTrigger, ShopMobileFilterDrawer } from "@/components/shop/ShopMobileFilterDrawer";
import { ShopFilterUiProvider } from "@/components/shop/shop-filter-ui-context";

/**
 * Desktop: filters in left sidebar. Mobile: full-width products + Filter drawer (Glossora-style).
 */
export function ShopCatalogLayout({
  filters,
  filtersDrawer,
  children,
}: {
  /** Sidebar filters (desktop). */
  filters: ReactNode;
  /** Same filters for mobile drawer (usually duplicate with drawer mode). */
  filtersDrawer: ReactNode;
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const sp = useSearchParams();

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (sp.get("q")) n++;
    if (sp.get("colors") || sp.get("color")) n++;
    if (sp.get("occasion")) n++;
    if (sp.get("design")) n++;
    if (sp.get("minPrice") || sp.get("maxPrice")) n++;
    if (sp.get("category") && sp.get("category") !== "all") n++;
    return n;
  }, [sp]);

  return (
    <>
      <div className="mt-4 lg:mt-6 lg:flex lg:flex-row lg:items-start lg:gap-10">
        <aside className="hidden shrink-0 lg:block lg:w-72">{filters}</aside>

        <div className="min-w-0 w-full flex-1">
          <ShopFilterUiProvider
            mobileTrigger={
              <ShopFilterTrigger
                onClick={() => setDrawerOpen(true)}
                activeCount={activeFilterCount}
              />
            }
          >
            {children}
          </ShopFilterUiProvider>
        </div>
      </div>

      <ShopMobileFilterDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        {filtersDrawer}
      </ShopMobileFilterDrawer>
    </>
  );
}
