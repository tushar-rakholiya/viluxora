import Link from "next/link";
import {
  StorefrontBreadcrumbShell,
  storefrontBreadcrumbListClass,
  storefrontBreadcrumbNavClass,
  storefrontPageTitleClass,
  storefrontPageTitleShellClass,
} from "@/components/layout/StorefrontBreadcrumbShell";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { type ProductCardProduct } from "@/components/shop/ProductCard";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { ShopCatalogLayout } from "@/components/shop/ShopCatalogLayout";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { ShopProductAreaClient } from "@/components/shop/ShopProductAreaClient";
import { buildProductWhere, sortOrderFromParam, type ShopParams } from "@/lib/prisma-products";
import { getCollectionFilterSidebarData } from "@/lib/data/shop-filters";
import { productToClient } from "@/lib/serialize";
import { clientProductToCard } from "@/lib/product-card-map";
import { vxPageShell } from "@/lib/storefront-classes";
import { unstable_noStore as noStore } from "next/cache";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

type SP = {
  q?: string;
  color?: string;
  colors?: string;
  occasion?: string;
  type?: string;
  design?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
};

type Params = { params: Promise<{ slug: string }>; searchParams: Promise<SP> };

function toCard(p: ReturnType<typeof productToClient>): ProductCardProduct {
  return clientProductToCard(p);
}

export default async function CollectionDetailPage({ params, searchParams }: Params) {
  noStore();
  const { slug } = await params;
  const sp = await searchParams;
  const collection = await prisma.collection.findUnique({
    where: { slug },
    include: {
      products: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: { product: true },
      },
    },
  });

  const collectionIds = (collection?.products ?? []).map((cp) => cp.productId);

  let products: ProductCardProduct[] = [];
  let dbError = false;
  let dbErrorDetail: string | null = null;
  let sidebar: Awaited<ReturnType<typeof getCollectionFilterSidebarData>> = {
    colors: [],
    occasions: [],
    types: [],
    nailDesigns: [],
    priceMin: 99,
    priceMax: 9999,
  };

  try {
    const [sidebarResult, productsResult] = await Promise.all([
      getCollectionFilterSidebarData(collectionIds),
      (async (): Promise<ProductCardProduct[]> => {
        if (collectionIds.length === 0) return [];

        const baseWhere = await buildProductWhere({
          category: undefined,
          q: sp.q,
          color: sp.color,
          colors: sp.colors,
          occasion: sp.occasion,
          type: sp.type,
          design: sp.design,
          minPrice: sp.minPrice,
          maxPrice: sp.maxPrice,
          featured: undefined,
        } satisfies ShopParams);

        const andValue = baseWhere.AND;
        const andArray = Array.isArray(andValue) ? andValue : andValue ? [andValue] : [];

        const where =
          andArray.length
            ? { ...baseWhere, AND: [...andArray, { id: { in: collectionIds } }] }
            : Object.keys(baseWhere).length
              ? { AND: [baseWhere, { id: { in: collectionIds } }] }
              : { id: { in: collectionIds } };

        const orderBy = sortOrderFromParam(sp.sort);
        const raw = await prisma.product.findMany({ where, orderBy: sp.sort ? orderBy : undefined });

        if (sp.sort) {
          return raw.map((p) => toCard(productToClient(p)));
        }
        const index = new Map(collectionIds.map((id, i) => [id, i] as const));
        return raw
          .slice()
          .sort((a, b) => (index.get(a.id) ?? 0) - (index.get(b.id) ?? 0))
          .map((p) => toCard(productToClient(p)));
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
    <>
      <StorefrontBreadcrumbShell>
        <nav aria-label="Breadcrumb" className={storefrontBreadcrumbNavClass}>
          <ol className={storefrontBreadcrumbListClass}>
            <li>
              <Link
                href="/"
                className="transition hover:text-[#FF3E6C] hover:underline underline-offset-4"
              >
                Home
              </Link>
            </li>
            <li className="flex items-center gap-x-2">
              <span aria-hidden className="text-[#111111]/35">
                ›
              </span>
              <Link
                href="/collections"
                className="transition hover:text-[#FF3E6C] hover:underline underline-offset-4"
              >
                Our collection
              </Link>
            </li>
            <li className="flex items-center gap-x-2">
              <span aria-hidden className="text-[#111111]/35">
                ›
              </span>
              <span className="text-[#111111]/80" aria-current="page">
                {collection?.title ?? "Collection"}
              </span>
            </li>
          </ol>
        </nav>
      </StorefrontBreadcrumbShell>

      <div className={storefrontPageTitleShellClass}>
        <h1 className={storefrontPageTitleClass}>{collection?.title ?? "Collection"}</h1>
      </div>

      <div className={`${vxPageShell} py-8 sm:py-10`}>
      <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-5">
        <Suspense fallback={<div className="mt-6 min-h-[40vh] animate-pulse rounded-2xl bg-white/50" />}>
        <ShopCatalogLayout
          filters={
            <ShopFilters
              mode="sidebar"
              colors={sidebar.colors}
              occasions={sidebar.occasions}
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
              types={sidebar.types}
              nailDesigns={sidebar.nailDesigns}
              priceMin={sidebar.priceMin}
              priceMax={sidebar.priceMax}
            />
          }
        >
            <GlassPanel strong className="mb-4 rounded-2xl p-3 sm:mb-6 sm:rounded-3xl sm:p-5">
              <form
                className="flex flex-col gap-3 sm:flex-row sm:items-end"
                method="get"
                action={`/collections/${encodeURIComponent(slug)}`}
              >
                <div className="flex-1">
                  <label className="text-xs font-semibold uppercase tracking-wide text-[#7c6aa0]">
                    Search products
                  </label>
                  <input
                    name="q"
                    defaultValue={sp.q ?? ""}
                    placeholder="Search products..."
                    className="mt-1 w-full rounded-xl border border-white/55 bg-white/45 px-4 py-2.5 text-sm text-[#3f3558] shadow-inner shadow-white/20 backdrop-blur-md placeholder:text-[#5b5470]/45 focus:border-[#FF3E6C]/35 focus:outline-none focus:ring-2 focus:ring-[#FF3E6C]/10"
                  />
                </div>
                <button
                  type="submit"
                  className="vx-btn-luxury rounded-[14px] bg-gradient-to-r from-[#FF3E6C] to-[#FF3E6C] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(255,79,160,0.28)] transition hover:brightness-105 active:brightness-95"
                >
                  Search
                </button>
              </form>
            </GlassPanel>

            {dbError ? (
              <div className="mx-auto max-w-lg text-center">
                <p className="text-sm leading-relaxed text-red-600/90">Database unavailable.</p>
                {dbErrorDetail ? (
                  <pre className="mt-3 max-h-40 overflow-auto rounded-lg bg-red-50 p-3 text-left text-xs text-red-800">
                    {dbErrorDetail}
                  </pre>
                ) : null}
              </div>
            ) : collectionIds.length === 0 ? (
              <GlassPanel className="p-10 text-center text-[#3f3558]/70">
                No products in this collection yet.
              </GlassPanel>
            ) : (
              <ShopProductAreaClient
                products={products}
                currentSort={sp.sort ?? ""}
                emptyMessage="No products match these filters."
              />
            )}
        </ShopCatalogLayout>
        </Suspense>
      </div>
    </div>
    </>
  );
}

