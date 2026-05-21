"use client";

import { useEffect, useState } from "react";

/**
 * rAF-throttled scroll position — one state update per frame max.
 */
export function useThrottledScrollY(threshold = 16): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let raf = 0;
    let last = false;

    const tick = () => {
      raf = 0;
      const next = window.scrollY > threshold;
      if (next !== last) {
        last = next;
        setScrolled(next);
      }
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(tick);
    };

    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [threshold]);

  return scrolled;
}

/**
 * rAF-throttled raw scrollY for docks / progress bars.
 */
export function useThrottledScrollYValue(): number {
  const [y, setY] = useState(0);

  useEffect(() => {
    let raf = 0;

    const tick = () => {
      raf = 0;
      setY(window.scrollY);
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(tick);
    };

    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return y;
}
