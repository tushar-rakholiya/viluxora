"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { WISHLIST_CHANGED_EVENT, type WishlistChangedDetail } from "@/lib/wishlist-events";

export function WishlistCount() {
  const { data: session, status } = useSession();
  const [n, setN] = useState(0);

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

  if (n < 1) return null;
  return (
    <span className="vx-header-badge">{n > 99 ? "99+" : n}</span>
  );
}
