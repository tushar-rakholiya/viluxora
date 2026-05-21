import type { ReactNode } from "react";

/** Shared breadcrumb bar spacing — matches Shop All (`Breadcrumbs` in site layout). */
export function StorefrontBreadcrumbShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-10 mx-auto w-full max-w-7xl px-3 pt-5 sm:px-4 sm:pt-6 lg:px-5">
      {children}
    </div>
  );
}

export const storefrontBreadcrumbNavClass = "flex justify-center";

export const storefrontBreadcrumbListClass =
  "flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#111111]";

export const storefrontPageTitleShellClass =
  "relative z-10 mx-auto w-full max-w-7xl px-3 pb-4 pt-0 sm:px-4 lg:px-5";

export const storefrontPageTitleClass =
  "mt-8 text-left text-4xl tracking-tight text-[#111111] sm:text-5xl font-[family-name:var(--font-display)] font-semibold";
