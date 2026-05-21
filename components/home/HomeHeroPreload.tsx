import { HOME_HERO_SLIDES } from "@/lib/home-hero-slides";

/** Early browser hints in HTML — both hero JPEGs before client JS hydrates. */
export function HomeHeroPreload() {
  return (
    <>
      {HOME_HERO_SLIDES.map((s) => (
        <link key={s.src} rel="preload" as="image" href={s.src} fetchPriority="high" />
      ))}
    </>
  );
}
