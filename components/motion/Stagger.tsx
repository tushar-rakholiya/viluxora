"use client";

import type { PropsWithChildren } from "react";
import { motion } from "framer-motion";
import { staggerContainer, viewportOnce } from "@/components/motion/variants";

export function StaggerContainer({
  children,
  className,
  stagger = 0.15,
  delay = 0,
}: PropsWithChildren<{ className?: string; stagger?: number; delay?: number }>) {
  return (
    <motion.div
      className={className}
      variants={staggerContainer(stagger, delay)}
      initial="hidden"
      whileInView="show"
      exit="exit"
      viewport={viewportOnce}
    >
      {children}
    </motion.div>
  );
}

