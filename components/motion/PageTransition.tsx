"use client";

import { Children, isValidElement, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { usePathname } from "next/navigation";
import { LUX_EASE_OUT, PAGE } from "@/lib/motion-presets";

export type PageTransitionProps = {
  children: ReactNode;
  /**
   * When the page has multiple top-level nodes (e.g. home `<>…</>`), add a light sequential fade-up.
   * Single-root pages use one smooth motion block.
   */
  staggerTopLevel?: boolean;
  className?: string;
};

const transitionIn = { duration: PAGE.durationIn, ease: LUX_EASE_OUT };
const transitionOut = { duration: PAGE.durationOut, ease: LUX_EASE_OUT };

const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: PAGE.staggerTopLevel,
      delayChildren: 0.04,
      when: "beforeChildren",
    },
  },
};

const staggerItem: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitionIn,
  },
};

/**
 * Route transitions: blur + fade + slide, `mode="wait"` to avoid white flash between routes.
 */
export function PageTransition({
  children,
  staggerTopLevel = true,
  className = "w-full min-w-0 bg-white",
}: PageTransitionProps) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const nodes = Children.toArray(children);
  const useStagger = staggerTopLevel && !reduce && nodes.length > 1;

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        className={className}
        initial={{ opacity: 0, y: PAGE.enterY, filter: `blur(${PAGE.blurPx}px)` }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{
          opacity: 0,
          y: PAGE.exitY,
          filter: `blur(${Math.round(PAGE.blurPx * 0.6)}px)`,
          transition: transitionOut,
        }}
        transition={transitionIn}
        style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
      >
        {useStagger ? (
          <motion.div variants={staggerContainer} initial="hidden" animate="visible">
            {nodes.map((node, i) => (
              <motion.div
                key={isValidElement(node) && node.key != null ? String(node.key) : `pt-${i}`}
                variants={staggerItem}
                className="min-w-0"
              >
                {node}
              </motion.div>
            ))}
          </motion.div>
        ) : (
          children
        )}
      </motion.div>
    </AnimatePresence>
  );
}
