"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { WISHLIST_CHANGED_EVENT, type WishlistChangedDetail } from "@/lib/wishlist-events";

export function WishlistCount() {
  const { data: session, status } = useSession();
  const [n, setN] = useState(0);
  const [pop, setPop] = useState(false);
  const reduce = useReducedMotion();
  const prevRef = useRef(0);

  const fetchCount = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist/count", { cache: "no-store" });
      const text = await res.text();
      if (!text.trim()) {
        setN(0);
        return;
      }
      const d = JSON.parse(text) as { count?: number };
      setN(d.count ?? 0);
    } catch {
      setN(0);
    }
  }, []);

  useEffect(() => {
    if (status !== "authenticated") {
      setN(0);
      prevRef.current = 0;
      return;
    }
    void fetchCount();

    const onChange = (e: Event) => {
      const ce = e as CustomEvent<WishlistChangedDetail>;
      if (typeof ce.detail?.count === "number") {
        setN(Math.max(0, ce.detail.count));
        return;
      }
      void fetchCount();
    };
    window.addEventListener(WISHLIST_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(WISHLIST_CHANGED_EVENT, onChange);
  }, [status, session?.user?.id, fetchCount]);

  useEffect(() => {
    if (n > prevRef.current) {
      setPop(true);
      const t = window.setTimeout(() => setPop(false), 520);
      prevRef.current = n;
      return () => window.clearTimeout(t);
    }
    prevRef.current = n;
  }, [n]);

  if (n < 1) return null;
  return (
    <motion.span
      className="vx-header-badge"
      animate={pop && !reduce ? { scale: [1, 1.35, 1] } : { scale: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {n > 99 ? "99+" : n}
    </motion.span>
  );
}
