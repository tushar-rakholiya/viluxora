"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ShopClearFiltersButton,
  ShopFilterTrigger,
  ShopMobileFilterDrawer,
} from "@/components/shop/ShopMobileFilterDrawer";
import { ShopFilterMobileProvider } from "@/components/shop/shop-filter-ui-context";

function countActiveFilters(sp: URLSearchParams) {
  let n = 0;
  if (sp.get("q")) n++;
  if (sp.get("colors") || sp.get("color")) n++;
  if (sp.get("occasion")) n++;
  if (sp.get("type")) n++;
  if (sp.get("design")) n++;
  if (sp.get("minPrice") || sp.get("maxPrice")) n++;
  if (sp.get("category") && sp.get("category") !== "all") n++;
  return n;
}

/**
 * Desktop: filters in left sidebar. Mobile: full-width products + full-screen filter drawer.
 */
export function ShopCatalogLayout({
  filters,
  filtersDrawer,
  children,
}: {
  filters: ReactNode;
  filtersDrawer: ReactNode;
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const activeFilterCount = useMemo(() => countActiveFilters(sp), [sp]);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const clearFilters = useCallback(() => {
    closeDrawer();
    router.replace(pathname, { scroll: false });
  }, [closeDrawer, router, pathname]);

  const mobileToolbar = (
    <div className="flex shrink-0 items-center gap-3 lg:hidden">
      <ShopFilterTrigger onClick={() => setDrawerOpen(true)} activeCount={activeFilterCount} />
      {activeFilterCount > 0 ? <ShopClearFiltersButton onClick={clearFilters} /> : null}
    </div>
  );

  return (
    <ShopFilterMobileProvider value={{ toolbar: mobileToolbar, closeDrawer }}>
      <div className="mt-4 lg:mt-6 lg:flex lg:flex-row lg:items-start lg:gap-10 xl:gap-12">
        <aside className="shop-filter-rail hidden shrink-0 lg:block lg:w-80 xl:w-[22rem]">{filters}</aside>

        <div className="shop-catalog-products min-w-0 w-full flex-1">{children}</div>
      </div>

      <ShopMobileFilterDrawer open={drawerOpen} onClose={closeDrawer}>
        {filtersDrawer}
      </ShopMobileFilterDrawer>
    </ShopFilterMobileProvider>
  );
}
