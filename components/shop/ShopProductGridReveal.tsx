"use client";

import { ProductCard, type ProductCardProduct } from "@/components/shop/ProductCard";
import { ScrollRevealList } from "@/components/motion/ScrollReveal";
import { shopGridClass } from "@/lib/shop-grid";

type LayoutMode = "grid" | "list";

export function ShopProductGridReveal({
  products,
  layout,
  cols,
  staggerChildren = 0.1,
}: {
  products: ProductCardProduct[];
  layout: LayoutMode;
  cols: "2" | "3" | "4" | "5";
  /** Delay between cards (seconds); slightly tighter on dense grids. */
  staggerChildren?: number;
}) {
  const gridClass = layout === "list" ? "flex flex-col gap-8" : shopGridClass(layout, cols);

  return (
    <ScrollRevealList staggerChildren={staggerChildren} className={gridClass}>
      {products.map((p) => (
        <div key={p._id} className={layout === "list" ? "w-full" : "min-w-0"}>
          <ProductCard product={p} variant={layout === "list" ? "list" : "grid"} />
        </div>
      ))}
    </ScrollRevealList>
  );
}
