/**
 * Central motion tokens — luxury beauty storefront (Framer Motion + CSS).
 * Prefer `transform` + `opacity` for GPU-friendly animation.
 */

/** Soft ease-out — matches premium scroll / page motion */
export const LUX_EASE_OUT = [0, 0, 0.2, 1] as const;

export const REVEAL = {
  duration: 0.8,
  distance: 40,
} as const;

export const PAGE = {
  blurPx: 10,
  enterY: 20,
  exitY: 12,
  durationIn: 0.62,
  durationOut: 0.42,
  staggerTopLevel: 0.036,
} as const;

export const PRODUCT_CARD = {
  hoverLift: -8,
  hoverDuration: 0.3,
} as const;

export const MAGNETIC = {
  stiffness: 380,
  damping: 28,
  maxOffset: 14,
} as const;
