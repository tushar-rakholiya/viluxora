"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Ensures each route navigation starts at top of page.
 * (We intentionally ignore querystring changes so filters can update without jumping.)
 */
export function ScrollToTopOnRouteChange() {
  const pathname = usePathname();

  useEffect(() => {
    // "instant" isn't a standard ScrollBehavior; "auto" is immediate.
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}

