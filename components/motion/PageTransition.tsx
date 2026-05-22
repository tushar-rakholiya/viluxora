"use client";

import { Children, isValidElement, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { usePathname } from "next/navigation";
import { LUX_EASE_OUT, PAGE } from "@/lib/motion-presets";

/** Catalog routes: skip fade-out transitions so back navigation does not leave a blank grid. */
const CATALOG_ROUTE = /^\/(shop|collections(\/|$)|product\/)/;

/** No fade-in on first paint — home, catalog, and all content/legal pages. */
const CONTENT_INSTANT_ROUTES =
  /^\/(about|contact|faqs|track-order|cart|checkout|wishlist|profile|login|register|forgot-password|reset-password|order-success|privacy-policy|shipping-policy|terms-and-service)(\/|$)/;

const isInstantEnterRoute = (pathname: string) =>
  pathname === "/" ||
  CATALOG_ROUTE.test(pathname) ||
  CONTENT_INSTANT_ROUTES.test(pathname);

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
 * Route transitions: opacity + slide (GPU-friendly), `mode="wait"` to avoid overlap jank.
 */
export function PageTransition({
  children,
  staggerTopLevel = true,
  className = "w-full min-w-0 bg-white",
}: PageTransitionProps) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const instantEnter = isInstantEnterRoute(pathname);
  const [backNavigation, setBackNavigation] = useState(false);
  const nodes = Children.toArray(children);
  const useStagger = staggerTopLevel && !reduce && nodes.length > 1 && !instantEnter;

  useEffect(() => {
    try {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (nav?.type === "back_forward") setBackNavigation(true);
    } catch {
      /* ignore */
    }
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setBackNavigation(true);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [pathname]);

  if (reduce || instantEnter) {
    return (
      <div key={pathname} className={className}>
        {children}
      </div>
    );
  }

  const skipEnter = backNavigation;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        className={className}
        initial={skipEnter ? false : { opacity: 0, y: PAGE.enterY }}
        animate={{ opacity: 1, y: 0 }}
        exit={{
          opacity: 0,
          y: PAGE.exitY,
          transition: transitionOut,
        }}
        transition={transitionIn}
        style={{
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          willChange: "transform, opacity",
        }}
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
