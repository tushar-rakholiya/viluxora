import Link from "next/link";
import { HOME_HERO } from "@/lib/home-hero-slides";

/** Full-width hero — desktop banner + portrait mobile image via `<picture>`. */
export function HomeResponsiveHero() {
  return (
    <section className="w-full bg-white" data-skip-auto-reveal>
      <div className="relative w-full overflow-hidden">
        <div className="relative aspect-[4/5] min-h-[280px] w-full sm:aspect-[21/11] md:aspect-[21/9] md:min-h-[220px]">
          <picture>
            <source media="(min-width: 768px)" srcSet={HOME_HERO.desktop.src} type="image/webp" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HOME_HERO.mobile.src}
              alt={HOME_HERO.mobile.alt}
              className="absolute inset-0 h-full w-full object-cover object-center"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <Link
            href="/shop"
            className="absolute inset-0 z-10"
            aria-label="Shop all press-on nails"
          />
        </div>
      </div>
    </section>
  );
}
