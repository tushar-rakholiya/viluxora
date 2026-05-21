"use client";

import { useCallback, useRef } from "react";

/** Throttle mousemove handlers to one update per animation frame. */
export function useRafMouseHandler(handler: (e: React.MouseEvent) => void) {
  const raf = useRef(0);
  const pending = useRef<React.MouseEvent | null>(null);

  return useCallback(
    (e: React.MouseEvent) => {
      pending.current = e;
      if (raf.current) return;
      raf.current = window.requestAnimationFrame(() => {
        raf.current = 0;
        const ev = pending.current;
        pending.current = null;
        if (ev) handler(ev);
      });
    },
    [handler],
  );
}
