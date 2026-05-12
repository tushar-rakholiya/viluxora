import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { ProductsAdminClient, type AdminProductRow } from "@/components/admin/ProductsAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  let list: AdminProductRow[] = [];
  let dbError = false;
  let dbErrorDetail: string | null = null;

  try {
    // Scalar-only select avoids Prisma parsing broken JSON in `images` / other Json columns
    // (invalid DB values otherwise throw "Unexpected end of JSON input" on findMany).
    const raw = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        category: true,
      },
    });
    list = raw.map((p) => ({
      _id: p.id,
      name: p.name,
      slug: p.slug,
      price: p.price,
      category: p.category,
    }));
  } catch (e) {
    dbError = true;
    dbErrorDetail = e instanceof Error ? e.message : String(e);
    if (process.env.NODE_ENV === "development") {
      console.error("[admin/products]", e);
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
          Products
        </h1>
        <Link
          href="/admin/products/new"
          className="rounded-xl bg-gradient-to-r from-[#B76E79] to-[#c98d96] px-5 py-2.5 text-center text-sm font-medium text-white"
        >
          Add product
        </Link>
      </div>

      {dbError ? (
        <div className="mt-8 max-w-xl space-y-2 text-amber-300">
          <p>
            Could not load products. Check MySQL is running and the same{" "}
            <code className="font-mono text-[#F8C8DC]">DATABASE_URL</code> is in{" "}
            <code className="font-mono text-[#F8C8DC]">.env</code> and{" "}
            <code className="font-mono text-[#F8C8DC]">.env.local</code>, then restart{" "}
            <code className="font-mono text-[#F8C8DC]">npm run dev</code>.
          </p>
          <p className="text-xs text-white/50">
            Test: <code className="font-mono text-[#F8C8DC]">/api/health/db</code>
          </p>
          {dbErrorDetail?.includes("JSON") || dbErrorDetail?.toLowerCase().includes("json") ? (
            <p className="text-xs text-white/70">
              If the error mentions JSON: a row in the <code className="font-mono">product</code> table likely has
              bad JSON (often <code className="font-mono">images</code>). Run the SQL file{" "}
              <code className="font-mono text-[#F8C8DC]">scripts/fix-viluxora-product-json.sql</code> in phpMyAdmin,
              then reload Shop.
            </p>
          ) : null}
          {process.env.NODE_ENV === "development" && dbErrorDetail ? (
            <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-black/40 p-3 text-left text-xs text-rose-200">
              {dbErrorDetail}
            </pre>
          ) : null}
        </div>
      ) : (
        <GlassPanel className="mt-8 overflow-x-auto border-white/20 bg-white/10 p-0">
          <ProductsAdminClient initial={list} />
        </GlassPanel>
      )}
    </div>
  );
}
