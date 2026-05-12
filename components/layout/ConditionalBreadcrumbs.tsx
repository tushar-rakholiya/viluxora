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
  if (pathname === "/cart") return null;
  // Collections index + collection detail pages render their own breadcrumb + heading.
  if (pathname === "/collections" || pathname.startsWith("/collections/")) return null;
  return <BreadcrumbsBlock />;
}

