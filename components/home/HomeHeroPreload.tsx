import { HOME_HERO } from "@/lib/home-hero-slides";

/** LCP: preload mobile + desktop hero (browser picks via picture media). */
export function HomeHeroPreload() {
  return (
    <>
      <link rel="preload" as="image" href={HOME_HERO.mobile.src} fetchPriority="high" />
      <link
        rel="preload"
        as="image"
        href={HOME_HERO.desktop.src}
        fetchPriority="high"
        media="(min-width: 768px)"
      />
    </>
  );
}
