"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ProductCard, type ProductCardProduct } from "@/components/shop/ProductCard";
import { ProductCardRevealProvider } from "@/components/shop/product-card-reveal-context";
import { shopGridClass } from "@/lib/shop-grid";
import { GRID_STAGGER_CAP, LUX_EASE_OUT } from "@/lib/motion-presets";

type LayoutMode = "grid" | "list";

const ITEM_DURATION = 0.42;

/**
 * Product grid — each card scroll-reveals (Framer whileInView) for a premium catalog feel.
 */
export function ShopProductGridReveal({
  products,
  layout,
  cols,
  isMobile = false,
}: {
  products: ProductCardProduct[];
  layout: LayoutMode;
  cols: "2" | "3" | "4" | "5";
  isMobile?: boolean;
}) {
  const reduce = useReducedMotion();
  const gridClass =
    layout === "list" ? shopGridClass("list", cols, isMobile) : shopGridClass(layout, cols, isMobile);
  const colN = layout === "list" ? 1 : Number(cols);

  return (
    <ProductCardRevealProvider>
      <div className={gridClass}>
        {products.map((p, index) => {
          const staggerDelay =
            reduce || index >= GRID_STAGGER_CAP
              ? 0
              : Math.min((index % colN) * 0.07, 0.28);

          return (
            <motion.div
              key={p._id}
              className={layout === "list" ? "w-full" : "min-w-0"}
              initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12, margin: "0px 0px -4% 0px" }}
              transition={{
                duration: reduce ? 0 : ITEM_DURATION,
                delay: staggerDelay,
                ease: LUX_EASE_OUT,
              }}
              style={reduce ? undefined : { willChange: "transform, opacity" }}
            >
              <ProductCard product={p} variant={layout === "list" ? "list" : "grid"} />
            </motion.div>
          );
        })}
      </div>
    </ProductCardRevealProvider>
  );
}
