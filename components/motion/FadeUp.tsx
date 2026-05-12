"use client";

import type { PropsWithChildren } from "react";
import { motion } from "framer-motion";
import { fadeUpItem, viewportOnce } from "@/components/motion/variants";

/**
 * Standalone fade-up reveal (use `FadeUpItem` inside a `StaggerContainer`).
 */
export function FadeUp({ children, className }: PropsWithChildren<{ className?: string }>) {
  return (
    <motion.div
      className={className}
      variants={fadeUpItem}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
    >
      {children}
    </motion.div>
  );
}

