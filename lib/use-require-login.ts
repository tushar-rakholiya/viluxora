"use client";

import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";

/** Client-side login gate for add-to-cart, reviews, header bag, etc. */
export function useRequireLogin() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const requireLogin = useCallback(
    (callbackPath?: string) => {
      if (status === "loading") return false;
      if (session?.user) return true;
      const next = callbackPath ?? pathname ?? "/shop";
      router.push(`/login?callbackUrl=${encodeURIComponent(next)}`);
      return false;
    },
    [session?.user, status, router, pathname]
  );

  return {
    requireLogin,
    isLoggedIn: !!session?.user,
    isLoading: status === "loading",
  };
}
