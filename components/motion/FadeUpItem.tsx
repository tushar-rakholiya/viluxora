"use client";

import type { PropsWithChildren } from "react";
import { motion } from "framer-motion";
import { fadeUpItem } from "@/components/motion/variants";

/** Child item for `StaggerContainer` (inherits parent's `initial/animate`). */
export function FadeUpItem({ children, className }: PropsWithChildren<{ className?: string }>) {
  return (
    <motion.div className={className} variants={fadeUpItem}>
      {children}
    </motion.div>
  );
}

