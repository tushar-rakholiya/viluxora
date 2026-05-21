"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { LUX_EASE_OUT, MAGNETIC } from "@/lib/motion-presets";

type Props = {
  children: ReactNode;
  className?: string;
  /** Stretch wrapper + child to 100% width (quick view, full-width CTAs). */
  fullWidth?: boolean;
  /** 0–1 — how strongly the content follows the cursor */
  strength?: number;
};

/**
 * Subtle magnetic pull on hover for primary CTAs (luxury ecommerce micro-interaction).
 * Disabled when `prefers-reduced-motion` is set.
 */
export function MagneticButton({
  children,
  className = "",
  fullWidth = false,
  strength = 0.38,
}: Props) {
  const layout = fullWidth ? "flex w-full" : "inline-flex";
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: MAGNETIC.stiffness, damping: MAGNETIC.damping });
  const sy = useSpring(y, { stiffness: MAGNETIC.stiffness, damping: MAGNETIC.damping });
  const max = MAGNETIC.maxOffset * strength;

  const move = useCallback(
    (e: React.MouseEvent) => {
      if (reduce || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = Math.max(-max, Math.min(max, (e.clientX - cx) * strength * 0.45));
      const dy = Math.max(-max, Math.min(max, (e.clientY - cy) * strength * 0.45));
      x.set(dx);
      y.set(dy);
    },
    [max, reduce, strength, x, y]
  );

  const leave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  if (reduce) {
    return <span className={`${layout} ${className}`.trim()}>{children}</span>;
  }

  return (
    <div
      ref={ref}
      className={`relative ${layout} ${className}`.trim()}
      onMouseMove={move}
      onMouseLeave={leave}
    >
      <motion.span
        style={{ x: sx, y: sy }}
        className={`${layout} will-change-transform`}
        whileHover={{ scale: 1.015, transition: { duration: 0.22, ease: LUX_EASE_OUT } }}
        whileTap={{ scale: 0.98, transition: { duration: 0.15, ease: LUX_EASE_OUT } }}
      >
        {children}
      </motion.span>
    </div>
  );
}
