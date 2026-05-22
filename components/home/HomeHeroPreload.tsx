import { HOME_HERO_SLIDES } from "@/lib/home-hero-slides";

/** LCP: preload first hero only; prefetch second after first paint. */
export function HomeHeroPreload() {
  const [first, second] = HOME_HERO_SLIDES;
  return (
    <>
      <link rel="preload" as="image" href={first.src} fetchPriority="high" />
      {second ? <link rel="prefetch" as="image" href={second.src} /> : null}
    </>
  );
}
