import { prisma } from "@/lib/prisma";
import { formatInr } from "@/lib/format";
import { GlassPanel } from "@/components/ui/GlassPanel";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getStats() {
  try {
    const [orderCount, productCount, paidSum] = await Promise.all([
      prisma.order.count(),
      prisma.product.count(),
      prisma.order.aggregate({
        where: { paymentStatus: "Paid" },
        _sum: { totalAmount: true },
      }),
    ]);
    const revenue = paidSum._sum.totalAmount ?? 0;
    return { orderCount, productCount, revenue, error: null as string | null };
  } catch {
    return {
      orderCount: 0,
      productCount: 0,
      revenue: 0,
      error: "Database unavailable",
    };
  }
}

export default async function AdminDashboardPage() {
  const { orderCount, productCount, revenue, error } = await getStats();

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Dashboard
      </h1>
      {error ? (
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-amber-300">
          {error} — add <code className="font-mono text-xs">DATABASE_URL</code> to{" "}
          <code className="font-mono text-xs">.env</code> and{" "}
          <code className="font-mono text-xs">.env.local</code>, start MySQL, run{" "}
          <code className="font-mono text-xs">npx prisma db push</code>, restart{" "}
          <code className="font-mono text-xs">npm run dev</code>.
        </p>
      ) : null}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <GlassPanel className="border-white/15 p-6 text-white">
          <p className="text-sm text-white/60">Products</p>
          <p className="mt-2 text-3xl font-semibold text-white">{productCount}</p>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <Link href="/admin/products" className="inline-block text-pink-300 hover:text-pink-200 hover:underline">
              Manage →
            </Link>
            <Link
              href="/admin/best-sellers"
              className="inline-block text-white/80 underline decoration-pink-400/60 underline-offset-2 hover:text-pink-200"
            >
              Best seller (home page) →
            </Link>
          </div>
        </GlassPanel>
        <GlassPanel className="border-white/15 p-6 text-white">
          <p className="text-sm text-white/60">Best seller (homepage)</p>
          <p className="mt-2 text-sm leading-relaxed text-white/70">
            Pick multiple products; they show in the home page Best seller section.
          </p>
          <Link
            href="/admin/best-sellers"
            className="mt-4 inline-block rounded-lg bg-gradient-to-r from-[#B76E79] to-[#c98d96] px-4 py-2 text-sm font-semibold text-white hover:brightness-105"
          >
            Open Best seller →
          </Link>
        </GlassPanel>
        <GlassPanel className="border-white/15 p-6 text-white">
          <p className="text-sm text-white/60">Orders</p>
          <p className="mt-2 text-3xl font-semibold text-white">{orderCount}</p>
          <Link href="/admin/orders" className="mt-3 inline-block text-sm text-pink-300 hover:text-pink-200 hover:underline">
            View all →
          </Link>
        </GlassPanel>
        <GlassPanel className="border-white/15 p-6 text-white">
          <p className="text-sm text-white/60">Revenue (paid)</p>
          <p className="mt-2 text-3xl font-semibold text-white">{formatInr(revenue)}</p>
        </GlassPanel>
      </div>

      <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#FF3E6C]/35 bg-[#FF3E6C]/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-white/90">
          <span className="font-semibold text-white">Best seller</span> — tick products to show in the{" "}
          <span className="text-white/80">home page</span> carousel. (Also in the left menu under{" "}
          <span className="text-white/80">Products</span>.)
        </p>
        <Link
          href="/admin/best-sellers"
          className="shrink-0 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#c98d96] px-5 py-2.5 text-center text-sm font-semibold text-white hover:brightness-105"
        >
          Open Best seller
        </Link>
      </div>
    </div>
  );
}
