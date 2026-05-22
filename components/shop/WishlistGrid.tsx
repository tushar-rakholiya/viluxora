"use client";

import { useEffect, useMemo, useState } from "react";
import { clientProductToCard } from "@/lib/product-card-map";
import type { ClientProduct } from "@/lib/serialize";
import { ProductCard, type ProductCardProduct } from "@/components/shop/ProductCard";
import { AnimatePresence } from "framer-motion";
import { AnimatedListItem } from "@/components/motion/AnimatedList";
import Link from "next/link";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { dispatchWishlistChanged } from "@/lib/wishlist-events";

export function WishlistGrid({ initial }: { initial: ProductCardProduct[] }) {
  const [items, setItems] = useState<ProductCardProduct[]>(initial);
  const ids = useMemo(() => new Set(items.map((p) => p._id)), [items]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { products?: ClientProduct[] };
        const next = (data.products ?? []).map((p) => clientProductToCard(p));
        if (!cancelled) setItems(next);
        dispatchWishlistChanged({ count: next.length });
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function remove(productId: string) {
    try {
      const res = await fetch(`/api/wishlist?productId=${encodeURIComponent(productId)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("wishlist delete failed");
    } catch {
      dispatchWishlistChanged();
      return;
    }
    let nextCount = 0;
    setItems((prev) => {
      const next = prev.filter((p) => p._id !== productId);
      nextCount = next.length;
      return next;
    });
    dispatchWishlistChanged({ count: nextCount });
  }

  if (items.length === 0) {
    return (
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
    );
  }

  return (
    <div className="mt-12">
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {items.map((p) => (
            <AnimatedListItem key={p._id} id={p._id} className="relative min-w-0">
              <button
                type="button"
                onClick={() => remove(p._id)}
                className="absolute left-3 top-3 z-30 rounded-full border border-black/10 bg-white/95 px-3 py-1 text-xs font-semibold text-[#171717] shadow-sm transition hover:bg-white"
                aria-label="Remove from wishlist"
                title="Remove"
              >
                Remove
              </button>
              <ProductCard product={p} variant="wishlist" />
            </AnimatedListItem>
          ))}
        </AnimatePresence>
      </div>
      {/* keep ids referenced so React doesn't drop memo in build */}
      <span className="sr-only">{ids.size}</span>
    </div>
  );
}

