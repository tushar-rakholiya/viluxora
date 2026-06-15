/** Home page hero — separate optimized assets for desktop and mobile viewports. */
export const HOME_HERO = {
  desktop: {
    src: "/home/home-hero-desktop.webp",
    alt: "Vi.Luxora — luxury handcrafted press-on nails at your fingertips",
  },
  mobile: {
    src: "/home/home-hero-mobile.webp",
    alt: "Vi.Luxora — luxury press-on nails",
  },
} as const;

/** @deprecated Use HOME_HERO — kept for any legacy imports. */
export const HOME_HERO_SLIDES = [HOME_HERO.desktop, HOME_HERO.mobile] as const;
