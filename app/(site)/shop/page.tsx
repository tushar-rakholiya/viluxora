import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { type ProductCardProduct } from "@/components/shop/ProductCard";
import { ShopCatalogLayout } from "@/components/shop/ShopCatalogLayout";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { ShopProductAreaClient } from "@/components/shop/ShopProductAreaClient";
import { buildProductWhere, sortOrderFromParam, type ShopParams } from "@/lib/prisma-products";
import { getShopFilterSidebarData } from "@/lib/data/shop-filters";
import { productToClient } from "@/lib/serialize";
import { clientProductToCard } from "@/lib/product-card-map";
import { vxPageShell } from "@/lib/storefront-classes";

export const dynamic = "force-dynamic";

type SP = {
  category?: string;
  q?: string;
  color?: string;
  colors?: string;
  occasion?: string;
  keyword?: string;
  type?: string;
  design?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  cols?: string;
  layout?: string;
};

function toCard(p: ReturnType<typeof productToClient>): ProductCardProduct {
  return clientProductToCard(p);
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  let products: ProductCardProduct[] = [];
  let dbError = false;
  let dbErrorDetail: string | null = null;
  let sidebar: Awaited<ReturnType<typeof getShopFilterSidebarData>> = {
    colors: [],
    occasions: [],
    keywords: [],
    types: [],
    nailDesigns: [],
    priceMin: 99,
    priceMax: 9999,
  };

  try {
    const [sidebarResult, productsResult] = await Promise.all([
      getShopFilterSidebarData(),
      (async () => {
        const where = await buildProductWhere({
          category: sp.category,
          q: sp.q,
          color: sp.color,
          colors: sp.colors,
          occasion: sp.occasion,
          keyword: sp.keyword,
          type: sp.type,
          design: sp.design,
          minPrice: sp.minPrice,
          maxPrice: sp.maxPrice,
          featured: undefined,
        } satisfies ShopParams);
        const orderBy = sortOrderFromParam(sp.sort);
        const raw = await prisma.product.findMany({ where, orderBy });
        return raw.map((p) => toCard(productToClient(p)));
      })(),
    ]);
    sidebar = sidebarResult;
    products = productsResult;
  } catch (e) {
    dbError = true;
    if (process.env.NODE_ENV === "development") {
      dbErrorDetail = e instanceof Error ? e.message : String(e);
    }
  }

  return (
    <div className={`${vxPageShell} py-8 sm:py-10`}>
      <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-6">
        <Suspense fallback={<div className="mt-6 min-h-[40vh] animate-pulse rounded-2xl bg-white/50" />}>
        <ShopCatalogLayout
          filters={
            <ShopFilters
              mode="sidebar"
              colors={sidebar.colors}
              occasions={sidebar.occasions}
              keywords={sidebar.keywords}
              types={sidebar.types}
              nailDesigns={sidebar.nailDesigns}
              priceMin={sidebar.priceMin}
              priceMax={sidebar.priceMax}
            />
          }
          filtersDrawer={
            <ShopFilters
              mode="drawer"
              colors={sidebar.colors}
              occasions={sidebar.occasions}
              keywords={sidebar.keywords}
              types={sidebar.types}
              nailDesigns={sidebar.nailDesigns}
              priceMin={sidebar.priceMin}
              priceMax={sidebar.priceMax}
            />
          }
        >
            {dbError ? (
              <div className="mx-auto max-w-lg text-center">
                <p className="text-sm leading-relaxed text-red-600/90">
                  Database unavailable. Put the same MySQL URL in{" "}
                  <code className="font-mono text-xs">.env</code> and{" "}
                  <code className="font-mono text-xs">.env.local</code> as{" "}
                  <code className="font-mono text-xs">DATABASE_URL=mysql://…</code>, start MySQL (e.g. XAMPP), then
                  run <code className="font-mono text-xs">npx prisma db push</code> and restart{" "}
                  <code className="font-mono text-xs">npm run dev</code>. Open{" "}
                  <code className="font-mono text-xs">/api/health/db</code> to verify the connection.
                </p>
                {dbErrorDetail ? (
                  <pre className="mt-3 max-h-40 overflow-auto rounded-lg bg-red-50 p-3 text-left text-xs text-red-800">
                    {dbErrorDetail}
                  </pre>
                ) : null}
              </div>
            ) : (
              <ShopProductAreaClient products={products} currentSort={sp.sort ?? ""} />
            )}
        </ShopCatalogLayout>
        </Suspense>
      </div>
    </div>
  );
}
