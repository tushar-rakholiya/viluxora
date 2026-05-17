"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ProductCard, type ProductCardProduct } from "@/components/shop/ProductCard";
import { shopGridClass } from "@/lib/shop-grid";
import { LUX_EASE_OUT } from "@/lib/motion-presets";

type LayoutMode = "grid" | "list";

const STAGGER_S = 0.034;
const ITEM_DURATION = 0.34;

/**
 * Product grid with mount-based stagger (not scroll-in-view), so every filter/navigation
 * remount shows cards reliably with a smooth, short animation.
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
  const gridKey = products.map((p) => String(p._id)).join("|");

  const container = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : STAGGER_S,
        delayChildren: reduce ? 0 : 0.02,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : ITEM_DURATION, ease: LUX_EASE_OUT },
    },
  };

  return (
    <motion.div
      key={gridKey}
      className={gridClass}
      variants={container}
      initial="hidden"
      animate="visible"
    >
      {products.map((p) => (
        <motion.div
          key={p._id}
          variants={item}
          className={layout === "list" ? "w-full" : "min-w-0"}
        >
          <ProductCard product={p} variant={layout === "list" ? "list" : "grid"} />
        </motion.div>
      ))}
    </motion.div>
  );
}
