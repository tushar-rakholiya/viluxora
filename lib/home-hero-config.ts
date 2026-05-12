/**
 * Home hero + first carousel slide — your brand collage lives in `public/brand/shop-all-hero.png`.
 *
 * Override with `.env.local`: NEXT_PUBLIC_HERO_HOME_IMAGE=https://...
 */
export const HERO_PRIMARY_IMAGE =
  (process.env.NEXT_PUBLIC_HERO_HOME_IMAGE ?? "").trim() || "/brand/shop-all-hero.png";

export const HERO_FEATURE_CARDS: readonly { title: string; body: string }[] = [
  {
    title: "Salon-level finish",
    body: "Hand-finished press-ons you can apply in minutes — no drying time.",
  },
  {
    title: "Reusable & light",
    body: "Designed to feel feather-light and wear again with gentle care.",
  },
  {
    title: "Delivered across India",
    body: "Secure checkout, careful packing, and tracking you can rely on.",
  },
];
