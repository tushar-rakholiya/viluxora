"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { LUX_EASE_OUT, MAGNETIC } from "@/lib/motion-presets";
import { useRafMouseHandler } from "@/lib/use-raf-mouse";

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
 * Disabled when `prefers-reduced-motion` is set or on coarse pointers (touch).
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
  const [coarsePointer, setCoarsePointer] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: MAGNETIC.stiffness, damping: MAGNETIC.damping });
  const sy = useSpring(y, { stiffness: MAGNETIC.stiffness, damping: MAGNETIC.damping });
  const max = MAGNETIC.maxOffset * strength;

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const sync = () => setCoarsePointer(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const moveRaw = useCallback(
    (e: React.MouseEvent) => {
      if (reduce || coarsePointer || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = Math.max(-max, Math.min(max, (e.clientX - cx) * strength * 0.45));
      const dy = Math.max(-max, Math.min(max, (e.clientY - cy) * strength * 0.45));
      x.set(dx);
      y.set(dy);
    },
    [max, reduce, coarsePointer, strength, x, y],
  );

  const move = useRafMouseHandler(moveRaw);

  const leave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  if (reduce || coarsePointer) {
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
        whileHover={{ scale: 1.012, transition: { duration: 0.2, ease: LUX_EASE_OUT } }}
        whileTap={{ scale: 0.98, transition: { duration: 0.14, ease: LUX_EASE_OUT } }}
      >
        {children}
      </motion.span>
    </div>
  );
}
