/**
 * Central motion tokens — luxury beauty storefront (Framer Motion + CSS).
 * Prefer `transform` + `opacity` for GPU-friendly animation.
 */

/** Soft ease-out — matches premium scroll / page motion */
export const LUX_EASE_OUT = [0, 0, 0.2, 1] as const;

export const REVEAL = {
  duration: 0.52,
  distance: 28,
} as const;

/** Auto-reveal on non-catalog pages — lighter than manual ScrollReveal blocks */
export const AUTO_REVEAL = {
  duration: 0.45,
  distance: 22,
} as const;

export const PAGE = {
  enterY: 16,
  exitY: 10,
  durationIn: 0.42,
  durationOut: 0.28,
  staggerTopLevel: 0.028,
} as const;

/** Max product cards that stagger on grid mount; rest appear instantly */
export const GRID_STAGGER_CAP = 12;

export const PRODUCT_CARD = {
  hoverLift: -8,
  hoverDuration: 0.3,
} as const;

export const MAGNETIC = {
  stiffness: 320,
  damping: 32,
  maxOffset: 10,
} as const;
