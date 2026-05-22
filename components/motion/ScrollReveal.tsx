"use client";

import { Children, isValidElement, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
  type Variants,
} from "framer-motion";
import { LUX_EASE_OUT, REVEAL } from "@/lib/motion-presets";

export { LUX_EASE_OUT } from "@/lib/motion-presets";

const DEFAULT_DURATION = REVEAL.duration;
const DEFAULT_DISTANCE = REVEAL.distance;

function hiddenState(
  direction: ScrollRevealDirection,
  distance: number,
  reduce: boolean | null,
): Record<string, number> {
  if (reduce) return { opacity: 1, x: 0, y: 0 };
  switch (direction) {
    case "down":
      return { opacity: 0, y: -distance, x: 0 };
    case "left":
      return { opacity: 0, x: distance, y: 0 };
    case "right":
      return { opacity: 0, x: -distance, y: 0 };
    case "up":
    default:
      return { opacity: 0, y: distance, x: 0 };
  }
}

export type ScrollRevealDirection = "up" | "down" | "left" | "right";

export type ScrollRevealListProps = {
  children: ReactNode;
  className?: string;
  staggerChildren?: number;
  delay?: number;
  amount?: number | "some" | "all";
  once?: boolean;
  /** Per-child motion duration */
  childDuration?: number;
};

/**
 * Staggered children (e.g. product grid): each child rises + fades sequentially when the group enters view once.
 */
export function ScrollRevealList({
  children,
  className,
  staggerChildren = 0.1,
  delay = 0,
  amount = 0.1,
  once = true,
  childDuration = DEFAULT_DURATION,
}: ScrollRevealListProps) {
  const reduce = useReducedMotion();
  const nodes = Children.toArray(children);

  const container: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : staggerChildren,
        delayChildren: reduce ? 0 : delay,
      },
    },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : Math.min(DEFAULT_DISTANCE, 28) },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : childDuration, ease: LUX_EASE_OUT },
    },
  };

  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount, margin: "0px 0px -6% 0px" }}
    >
      {nodes.map((child, i) => (
        <motion.div
          key={isValidElement(child) && child.key != null ? String(child.key) : `sr-${i}`}
          variants={item}
          className="min-w-0"
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}

export type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  /** Extra delay before this block animates (seconds) */
  delay?: number;
  duration?: number;
  direction?: ScrollRevealDirection;
  /** Pixel offset for enter animation */
  distance?: number;
  /** How much of the element must be visible to trigger (0–1) */
  amount?: number | "some" | "all";
  /** Fire only the first time the element enters the viewport */
  once?: boolean;
  as?: "div" | "section" | "article" | "footer" | "header" | "main" | "aside";
  /**
   * When set, each direct child uses the same rise + fade with stagger (grids, rows).
   * Use `ScrollRevealList` directly if you need more control.
   */
  staggerChildren?: number;
  /** Alias for `staggerChildren` */
  stagger?: number;
} & Omit<HTMLMotionProps<"div">, "children" | "initial" | "animate" | "transition">;

const motionTags = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  footer: motion.footer,
  header: motion.header,
  main: motion.main,
  aside: motion.aside,
} as const;

/**
 * Scroll-in reveal (once): opacity 0→1, translateY(40px)→0, ~0.8s ease-out.
 * Pass `staggerChildren` to animate each direct child in sequence (product grids).
 */
export function ScrollReveal({
  children,
  className,
  delay = 0,
  duration = DEFAULT_DURATION,
  direction = "up",
  distance = DEFAULT_DISTANCE,
  amount = 0.12,
  once = true,
  as = "div",
  staggerChildren,
  stagger,
  ...rest
}: ScrollRevealProps) {
  const reduce = useReducedMotion();
  const staggerVal = staggerChildren ?? stagger;
  if (staggerVal !== undefined) {
    return (
      <ScrollRevealList
        className={className}
        staggerChildren={staggerVal}
        delay={delay}
        amount={amount}
        once={once}
        childDuration={duration}
      >
        {children}
      </ScrollRevealList>
    );
  }
  const Tag = motionTags[as];

  return (
    <Tag
      className={className}
      initial={hiddenState(direction, distance, !!reduce)}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{
        once,
        amount,
        margin: amount === 0 ? "0px 0px 0px 0px" : "0px 0px -8% 0px",
      }}
      transition={{
        duration: reduce ? 0 : duration,
        delay: reduce ? 0 : delay,
        ease: LUX_EASE_OUT,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
