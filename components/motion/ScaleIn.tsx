"use client";

import type { PropsWithChildren } from "react";
import { motion } from "framer-motion";
import { scaleInItem, viewportOnce } from "@/components/motion/variants";

export function ScaleIn({ children, className }: PropsWithChildren<{ className?: string }>) {
  return (
    <motion.div
      className={className}
      variants={scaleInItem}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
    >
      {children}
    </motion.div>
  );
}

