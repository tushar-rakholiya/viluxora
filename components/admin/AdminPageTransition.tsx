"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LUX_EASE_OUT } from "@/lib/motion-presets";

/** Smooth fade/slide when navigating between admin routes. */
export function AdminPageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  if (reduce) {
    return <div key={pathname}>{children}</div>;
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: LUX_EASE_OUT }}
      className="min-w-0 admin-content-enter"
    >
      {children}
    </motion.div>
  );
}
