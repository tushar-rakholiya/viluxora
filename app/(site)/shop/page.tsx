import { prisma } from "@/lib/prisma";
import { ProductCard, type ProductCardProduct } from "@/components/shop/ProductCard";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { ShopSort } from "@/components/shop/ShopSort";
import { ShopViewControls } from "@/components/shop/ShopViewControls";
import { buildProductWhere, sortOrderFromParam, type ShopParams } from "@/lib/prisma-products";
import { getShopFilterSidebarData } from "@/lib/data/shop-filters";
import { productToClient } from "@/lib/serialize";
import { shopGridClass } from "@/lib/shop-grid";
import { clientProductToCard } from "@/lib/product-card-map";
import { vxPageShell } from "@/lib/storefront-classes";

export const dynamic = "force-dynamic";

type SP = {
  category?: string;
  q?: string;
  color?: string;
  colors?: string;
  occasion?: string;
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
  const layout = sp.layout === "list" ? "list" : "grid";
  const cols = sp.cols === "5" ? "5" : sp.cols === "4" ? "4" : sp.cols === "2" ? "2" : "3";
  let products: ProductCardProduct[] = [];
  let categories: string[] = [];
  let dbError = false;
  let dbErrorDetail: string | null = null;
  const sidebar = await getShopFilterSidebarData();

  try {
    const where = await buildProductWhere({
      category: sp.category,
      q: sp.q,
      color: sp.color,
      colors: sp.colors,
      occasion: sp.occasion,
      design: sp.design,
      minPrice: sp.minPrice,
      maxPrice: sp.maxPrice,
      featured: undefined,
    } satisfies ShopParams);
    const orderBy = sortOrderFromParam(sp.sort);
    const raw = await prisma.product.findMany({ where, orderBy });
    products = raw.map((p) => toCard(productToClient(p)));

    const catRows = await prisma.product.findMany({
      select: { category: true },
      distinct: ["category"],
    });
    categories = catRows.map((c) => c.category);
  } catch (e) {
    dbError = true;
    if (process.env.NODE_ENV === "development") {
      dbErrorDetail = e instanceof Error ? e.message : String(e);
    }
  }

  return (
    <div className={`${vxPageShell} py-8 sm:py-10`}>
      <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-6">
        <div className="mt-6 flex flex-col gap-10 lg:flex-row">
          <aside className="shrink-0 lg:w-72">
            <ShopFilters
              colors={sidebar.colors}
              occasions={sidebar.occasions}
              nailDesigns={sidebar.nailDesigns}
              priceMin={sidebar.priceMin}
              priceMax={sidebar.priceMax}
            />
          </aside>

          <div className="min-w-0 flex-1">
            <div className="vx-glass-saas mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl px-4 py-3 shadow-md shadow-violet-900/8 sm:px-5">
              <ShopSort currentSort={sp.sort ?? ""} />
              <div className="flex flex-wrap items-center gap-4">
                <ShopViewControls layout={layout} cols={cols} />
                <p className="text-sm font-medium text-[#3f3558]/60">{products.length} products</p>
              </div>
            </div>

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
            ) : products.length === 0 ? (
              <GlassPanel className="p-10 text-center text-[#3f3558]/70">
                No products match. Add inventory in Admin → Products, or relax filters.
              </GlassPanel>
            ) : (
              <div className="bg-white p-0">
                <div
                  className={
                    layout === "list"
                      ? "flex flex-col gap-8"
                      : shopGridClass(layout, cols)
                  }
                >
                  {products.map((p) => (
                    <ProductCard
                      key={p._id}
                      product={p}
                      variant={layout === "list" ? "list" : "grid"}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
