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

/** One product card “hover” at a time on mobile — tracks finger while scrolling. */
export function ProductCardRevealProvider({ children }: { children: React.ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchingRef = useRef(false);
  const lastPointRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef(0);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const reveal = useCallback(
    (id: string) => {
      clearHideTimer();
      setActiveId(id);
    },
    [clearHideTimer],
  );

  const hide = useCallback(() => {
    clearHideTimer();
    setActiveId(null);
  }, [clearHideTimer]);

  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    if (!mq.matches) return;

    const applyAt = (x: number, y: number) => {
      lastPointRef.current = { x, y };
      const id = productIdFromPoint(x, y);
      setActiveId((prev) => (prev === id ? prev : id));
      if (!id) clearHideTimer();
    };

    const pollWhileTouching = () => {
      if (!touchingRef.current) return;
      const { x, y } = lastPointRef.current;
      applyAt(x, y);
      rafRef.current = requestAnimationFrame(pollWhileTouching);
    };

    const stopPoll = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      clearHideTimer();
      touchingRef.current = true;
      const t = e.touches[0];
      if (t) applyAt(t.clientX, t.clientY);
      stopPoll();
      rafRef.current = requestAnimationFrame(pollWhileTouching);
    };

    const onTouchMove = (e: TouchEvent) => {
      clearHideTimer();
      const t = e.touches[0];
      if (t) applyAt(t.clientX, t.clientY);
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length > 0) return;
      touchingRef.current = false;
      stopPoll();

      const t = e.changedTouches[0];
      const endId = t ? productIdFromPoint(t.clientX, t.clientY) : null;

      if (endId) {
        /** Brief hold so wishlist / eye / select can receive the tap. */
        hideTimerRef.current = setTimeout(() => setActiveId(null), 140);
      } else {
        setActiveId(null);
      }
    };

    const onScroll = () => {
      if (!touchingRef.current) setActiveId(null);
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });

    return () => {
      stopPoll();
      clearHideTimer();
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [clearHideTimer]);

  const value = useMemo(() => ({ activeId, reveal, hide }), [activeId, reveal, hide]);
  return (
    <ProductCardRevealContext.Provider value={value}>{children}</ProductCardRevealContext.Provider>
  );
}

export function useProductCardReveal() {
  return useContext(ProductCardRevealContext);
}
