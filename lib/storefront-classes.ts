/**
 * Storefront page shell — matches Home hero lavender (#E9E1FC) + soft light wells (see `.vx-storefront-shell` in globals.css).
 */
export const vxPageShell = "vx-storefront-shell";

/** Auth pages: storefront shell + centered layout; `vx-auth-page` keeps scroll-reveal enabled */
export const vxPageShellAuth =
  "vx-storefront-shell vx-auth-page flex min-h-[70vh] items-center justify-center px-4 py-16";

/** Primary nav — Roboto Medium, black; hover pink (#FF3E6C) */
export const vxNavLinkClass =
  "group relative shrink-0 whitespace-nowrap font-[family-name:var(--font-roboto)] text-[10px] font-medium uppercase tracking-[0.12em] text-black transition-colors duration-300 hover:text-[#FF3E6C] sm:text-[11px] sm:tracking-[0.14em] lg:tracking-[0.16em] after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-[#FF3E6C] after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:after:scale-x-100";

export const vxNavLinkActiveClass =
  "border-b-[2.5px] border-[#FF3E6C] pb-0.5 text-black after:!scale-x-0";
export const vxNavLinkInactiveClass = "border-b-[2.5px] border-transparent pb-0.5";
