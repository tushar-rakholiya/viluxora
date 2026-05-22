"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { LUX_EASE_OUT } from "@/lib/motion-presets";

const ease = LUX_EASE_OUT;

type ItemProps = {
  id: string;
  children: ReactNode;
  className?: string;
  as?: "div" | "li";
};

/** Cart / wishlist rows — smooth add + remove on mobile and desktop. */
export function AnimatedListItem({ id, children, className, as = "div" }: ItemProps) {
  const reduce = useReducedMotion();
  const Comp = as === "li" ? motion.li : motion.div;

  return (
    <Comp
      key={id}
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, scale: 0.97, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={
        reduce
          ? undefined
          : { opacity: 0, scale: 0.94, x: -16, transition: { duration: 0.28, ease } }
      }
      transition={{ duration: 0.34, ease }}
      className={className}
    >
      {children}
    </Comp>
  );
}

export function AnimatedList({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul";
}) {
  const reduce = useReducedMotion();
  const Wrapper = Tag === "ul" ? motion.ul : motion.div;

  return (
    <Wrapper className={className} layout={!reduce}>
      <AnimatePresence mode="popLayout" initial={false}>
        {children}
      </AnimatePresence>
    </Wrapper>
  );
}
