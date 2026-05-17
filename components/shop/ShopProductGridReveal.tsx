"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ProductCard, type ProductCardProduct } from "@/components/shop/ProductCard";
import { ProductCardRevealProvider } from "@/components/shop/product-card-reveal-context";
import { shopGridClass } from "@/lib/shop-grid";
import { LUX_EASE_OUT } from "@/lib/motion-presets";

type LayoutMode = "grid" | "list";

const STAGGER_S = 0.034;
const ITEM_DURATION = 0.34;

/**
 * Product grid with staggered cards and animated list ↔ grid switches on mobile/desktop.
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
  const viewKey = `${layout}-${cols}-${isMobile ? "m" : "d"}`;
  const gridKey = products.map((p) => String(p._id)).join("|");

  const container = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : STAGGER_S,
        delayChildren: reduce ? 0 : 0.04,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 14, scale: reduce ? 1 : 0.97 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: reduce ? 0 : ITEM_DURATION, ease: LUX_EASE_OUT },
    },
  };

  return (
    <ProductCardRevealProvider>
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={`${viewKey}|${gridKey}`}
        className={gridClass}
        initial={{ opacity: 0, y: reduce ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reduce ? 0 : -10 }}
        transition={{ duration: reduce ? 0 : 0.3, ease: LUX_EASE_OUT }}
        variants={container}
      >
        {products.map((p) => (
          <motion.div
            key={p._id}
            layout={reduce ? false : "position"}
            variants={item}
            transition={{ layout: { duration: 0.28, ease: LUX_EASE_OUT } }}
            className={layout === "list" ? "w-full" : "min-w-0"}
          >
            <ProductCard product={p} variant={layout === "list" ? "list" : "grid"} />
          </motion.div>
        ))}
      </motion.div>
    </AnimatePresence>
    </ProductCardRevealProvider>
  );
}
