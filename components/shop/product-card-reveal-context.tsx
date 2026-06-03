"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

type Ctx = {
  activeId: string | null;
  reveal: (id: string) => void;
  hide: () => void;
};

const ProductCardRevealContext = createContext<Ctx | null>(null);

const CARD_SELECTOR = "[data-product-card]";

function productIdFromPoint(x: number, y: number): string | null {
  const hit = document.elementFromPoint(x, y);
  const card = hit?.closest(CARD_SELECTOR);
  return card?.getAttribute("data-product-card") ?? null;
}

/** One product card “hover” at a time on mobile — finger position while scrolling. */
export function ProductCardRevealProvider({ children }: { children: React.ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reveal = useCallback((id: string) => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setActiveId(id);
  }, []);

  const hide = useCallback(() => setActiveId(null), []);

  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    if (!mq.matches) return;

    const applyAt = (x: number, y: number) => {
      const id = productIdFromPoint(x, y);
      if (id) setActiveId(id);
      else setActiveId(null);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      const t = e.touches[0];
      if (t) applyAt(t.clientX, t.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) applyAt(t.clientX, t.clientY);
    };

    const onTouchEnd = () => {
      hideTimerRef.current = setTimeout(() => setActiveId(null), 380);
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  const value = useMemo(() => ({ activeId, reveal, hide }), [activeId, reveal, hide]);
  return (
    <ProductCardRevealContext.Provider value={value}>{children}</ProductCardRevealContext.Provider>
  );
}

export function useProductCardReveal() {
  return useContext(ProductCardRevealContext);
}
