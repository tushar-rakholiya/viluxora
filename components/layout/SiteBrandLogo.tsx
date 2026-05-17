"use client";

import Image from "next/image";
import { SITE_BRAND_LOGO_ALT, SITE_BRAND_LOGO_SRC } from "@/lib/site";

/** Matches `public/vi-luxora-brand.png` — used for aspect ratio / layout shift. */
const BRAND_W = 1024;
const BRAND_H = 314;

type Props = {
  variant?: "header" | "hero" | "footer" | "checkout";
  className?: string;
};

/**
 * Official brand lockup — raster only (matches supplied artwork). No card, border, or clip crop:
 * sits flush on the theme background. Export PNG with transparency for non-white sections.
 */
export function SiteBrandLogo({ variant = "header", className = "" }: Props) {
  const heightClass =
    variant === "header"
      ? "h-9 w-auto sm:h-10"
      : variant === "checkout"
        ? "h-8 w-auto max-w-[min(100%,13rem)] sm:h-9"
      : variant === "hero"
        ? "h-[4.25rem] w-auto max-w-full sm:h-[5rem] lg:h-[5.5rem]"
        : "h-14 w-auto sm:h-16";

  const sizes =
    variant === "header"
      ? "(max-width: 640px) 200px, 240px"
      : variant === "checkout"
        ? "(max-width: 640px) 180px, 220px"
      : variant === "hero"
        ? "(max-width: 640px) min(92vw, 520px), 560px"
        : "(max-width: 640px) 320px, 400px";

  const objectPosition = variant === "checkout" ? "object-center" : "object-left";

  /** Footer only: PNG may include a white plate — multiply lets pink show through (top nav / hero unchanged). */
  const footerBlend = variant === "footer" ? "mix-blend-multiply" : "";

  return (
    <Image
      src={SITE_BRAND_LOGO_SRC}
      alt={SITE_BRAND_LOGO_ALT}
      width={BRAND_W}
      height={BRAND_H}
      priority={variant !== "footer"}
      sizes={sizes}
      className={`${heightClass} object-contain ${objectPosition} ${footerBlend} ${className}`.trim()}
    />
  );
}
