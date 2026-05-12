"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export function WishlistCount() {
  const { data: session, status } = useSession();
  const [n, setN] = useState(0);

  async function fetchCount() {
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
  }

  useEffect(() => {
    if (status !== "authenticated") {
      setN(0);
      return;
    }
    fetchCount();

    const onChange = () => fetchCount();
    window.addEventListener("viluxora-wishlist-changed", onChange);
    return () => window.removeEventListener("viluxora-wishlist-changed", onChange);
  }, [status, session?.user?.id]);

  if (n < 1) return null;
  return (
    <span className="vx-header-badge">{n > 99 ? "99+" : n}</span>
  );
}
