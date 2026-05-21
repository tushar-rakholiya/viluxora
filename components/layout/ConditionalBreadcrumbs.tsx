"use client";

import { usePathname } from "next/navigation";
import BreadcrumbsBlock from "@/components/layout/BreadcrumbsBlock";

const LEGAL_STOREFRONT_PATHS = new Set([
  "/privacy-policy",
  "/shipping-policy",
  "/terms-and-service",
]);

export function ConditionalBreadcrumbs() {
  const pathname = usePathname() || "/";
  if (LEGAL_STOREFRONT_PATHS.has(pathname)) return null;
  // Hide the global breadcrumb/heading on pages that render their own.
  if (pathname === "/product" || pathname.startsWith("/product/")) return null;
  // Collection detail keeps a 3-level trail (Home › Our collection › Title).
  if (pathname.startsWith("/collections/") && pathname !== "/collections") return null;
  return <BreadcrumbsBlock />;
}

