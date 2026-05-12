export const EASE_LUX: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const fadeUpItem = {
  hidden: { opacity: 0, y: 60, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, ease: EASE_LUX },
  },
  exit: {
    opacity: 0,
    y: 20,
    scale: 0.98,
    filter: "blur(8px)",
    transition: { duration: 0.6, ease: EASE_LUX },
  },
} as const;

export const scaleInItem = {
  hidden: { opacity: 0, scale: 0.96 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.8, ease: EASE_LUX },
  },
} as const;

export const staggerContainer = (staggerChildren = 0.15, delayChildren = 0) =>
  ({
    hidden: {},
    show: {
      transition: { staggerChildren, delayChildren },
    },
  }) as const;

export const viewportOnce = { once: true as const, amount: 0.2 as const };
