import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BestSellersAdminClient, type BestSellerRow } from "@/components/admin/BestSellersAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminBestSellersPage() {
  let rows: BestSellerRow[] = [];
  let dbError: string | null = null;

  try {
    const raw = await prisma.product.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        bestSeller: true,
      },
    });
    rows = raw.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: p.price,
      bestSeller: p.bestSeller,
    }));
  } catch (e) {
    dbError = e instanceof Error ? e.message : String(e);
  }

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
            Best seller
          </h1>
          <p className="mt-2 text-sm text-white/55">
            Full product list below — tick several products, then Save. They appear on the home page Best seller strip.{" "}
            <Link href="/" className="text-pink-300 underline hover:text-pink-200">
              View site
            </Link>
          </p>
        </div>
        <Link
          href="/admin/products"
          className="rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-center text-sm text-white/90 hover:bg-white/10"
        >
          All products
        </Link>
      </div>

      {dbError ? (
        <div className="mt-8 max-w-xl rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          Could not load products. If you just added the <code className="font-mono text-xs">bestSeller</code>{" "}
          column, run <code className="font-mono text-xs">npx prisma db push</code> against this database.
          <pre className="mt-2 max-h-32 overflow-auto text-xs text-white/70">{dbError}</pre>
        </div>
      ) : (
        <BestSellersAdminClient initial={rows} />
      )}
    </div>
  );
}
