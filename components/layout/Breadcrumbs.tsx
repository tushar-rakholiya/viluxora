"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  StorefrontBreadcrumbShell,
  storefrontBreadcrumbListClass,
  storefrontBreadcrumbNavClass,
  storefrontPageTitleClass,
  storefrontPageTitleShellClass,
} from "@/components/layout/StorefrontBreadcrumbShell";

const LABELS: Record<string, string> = {
  shop: "Shop All",
  collections: "Our collection",
  "track-order": "Track Order",
  about: "About us",
  contact: "Contact",
  faqs: "FAQ's",
  cart: "Shopping Cart",
  checkout: "Checkout",
  wishlist: "Wishlist",
  profile: "Profile",
  login: "Login",
  register: "Register",
  "forgot-password": "Forgot Password",
  "reset-password": "Reset Password",
  "order-success": "Order Success",
  product: "Product",
  "privacy-policy": "Privacy Policy",
  "shipping-policy": "Shipping Policy",
  "terms-and-service": "Terms And Service",
};

function labelForSegment(seg: string) {
  const cleaned = decodeURIComponent(seg);
  return LABELS[cleaned] ?? cleaned.replace(/-/g, " ");
}

export function Breadcrumbs() {
  const pathname = usePathname() || "/";
  const parts = pathname.split("?")[0]!.split("#")[0]!.split("/").filter(Boolean);

  // Show on all pages except Home.
  if (parts.length === 0) return null;

  const crumbs = parts.map((seg, idx) => {
    const href = `/${parts.slice(0, idx + 1).join("/")}`;
    return { href, label: labelForSegment(seg) };
  });

  return (
    <div className="relative z-10 mx-auto w-full max-w-7xl px-3 pt-5 sm:px-4 sm:pt-6 lg:px-5">
      <nav aria-label="Breadcrumb" className="flex justify-center">
        <ol className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#111111]">
          <li>
            <Link
              href="/"
              className="transition hover:text-[#FF3E6C] hover:underline underline-offset-4"
            >
              Home
            </Link>
          </li>
          {crumbs.map((c) => (
            <li key={c.href} className="flex items-center gap-x-2">
              <span aria-hidden className="text-[#111111]/35">
                ›
              </span>
              <Link
                href={c.href}
                className="transition hover:text-[#FF3E6C] hover:underline underline-offset-4"
              >
                {c.label}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </StorefrontBreadcrumbShell>
  );
}

export function PageHeading() {
  const pathname = usePathname() || "/";
  const parts = pathname.split("?")[0]!.split("#")[0]!.split("/").filter(Boolean);
  if (parts.length === 0) return null;

  // Collection detail pages render a server-side title (slug isn't pretty).
  if (parts[0] === "collections" && parts.length > 1) return null;

  const pathOnly = pathname.split("?")[0]!.split("#")[0]!;
  const last = parts[parts.length - 1]!;
  let title = labelForSegment(last);
  if (pathOnly === "/collections") title = "Category";

  /** Roboto semibold only where requested (e.g. Shop All, Track Order) — other routes keep display font */
  const robotoPageTitle =
    pathOnly === "/shop" || pathOnly === "/track-order";

  return (
    <div className={storefrontPageTitleShellClass}>
      <h1
        className={`${storefrontPageTitleClass} ${
          robotoPageTitle ? "vx-roboto-semibold !font-[family-name:var(--font-ui)]" : ""
        }`}
      >
        {title}
      </h1>
    </div>
  );
}

