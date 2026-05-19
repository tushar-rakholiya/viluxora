import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { productToClient } from "@/lib/serialize";
import { clientProductToCard } from "@/lib/product-card-map";
import { vxPageShell } from "@/lib/storefront-classes";
import type { ProductCardProduct } from "@/components/shop/ProductCard";
import { WishlistGrid } from "@/components/shop/WishlistGrid";

export const metadata = {
  title: "Wishlist",
  description: "Your saved Vi.Luxora products.",
};

export default async function WishlistPage() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/wishlist");
  }

  let products: ProductCardProduct[] = [];
  try {
    const rows = await prisma.wishlist.findMany({
      where: { userId: session.user.id },
      include: { product: true },
    });
    const live = rows.filter((r) => r.product);
    const staleIds = rows.filter((r) => !r.product).map((r) => r.productId);
    if (staleIds.length > 0) {
      await prisma.wishlist.deleteMany({
        where: { userId: session.user.id, productId: { in: staleIds } },
      });
    }
    products = live.map((r) => clientProductToCard(productToClient(r.product)));
  } catch {
    products = [];
  }

  return (
    <div className={`${vxPageShell} py-16`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {products.length === 0 ? (
          <GlassPanel className="mx-auto mt-12 max-w-xl p-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6aa0]">
              Wishlist
            </p>
            <p className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#3f3558]">
              Your wishlist is empty
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-[#3f3558]/70">
              Save your favorites here so you can find them quickly anytime.
            </p>
            <Link
              href="/shop"
              className="vx-btn-luxury mt-6 inline-flex items-center justify-center rounded-full bg-[#FF3E6C] px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-500/25 transition hover:brightness-105"
            >
              Continue shopping
            </Link>
          </GlassPanel>
        ) : (
          <WishlistGrid initial={products} />
        )}
      </div>
    </div>
  );
}
