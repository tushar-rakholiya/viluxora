import { preload } from "react-dom";
import { HomeHeroPreload } from "@/components/home/HomeHeroPreload";
import { HOME_HERO_SLIDES } from "@/lib/home-hero-slides";
import { WhyUs } from "@/components/home/WhyUs";
import { SocialProof } from "@/components/home/SocialProof";
import { Reviews } from "@/components/home/Reviews";
import { BestSellerScroller } from "@/components/home/BestSellerScroller";
import { CustomizeNailsSection } from "@/components/home/CustomizeNailsSection";
import { getHomeCustomize } from "@/lib/data/home-customize";
import { HomeCarousel } from "@/components/home/HomeCarousel";
import { getHomeBestSellerProducts } from "@/lib/data/products";
import type { ProductCardProduct } from "@/components/shop/ProductCard";
import { clientProductToCard } from "@/lib/product-card-map";

/** ISR for the route shell; best-seller rows use `unstable_noStore` in `getHomeBestSellerProducts` so picks stay fresh. */
export const revalidate = 120;

function mapProducts(docs: Awaited<ReturnType<typeof getHomeBestSellerProducts>>): ProductCardProduct[] {
  return docs.map((p) => clientProductToCard(p));
}

export default async function HomePage() {
  preload(HOME_HERO_SLIDES[0]!.src, { as: "image", fetchPriority: "high" });

  const [featured, customize] = await Promise.all([
    getHomeBestSellerProducts(24),
    getHomeCustomize(),
  ]);
  const products = mapProducts(featured);

  return (
    <>
      <HomeHeroPreload />
      <section className="w-full bg-white" data-skip-auto-reveal>
        <div className="relative w-full">
          <div className="relative aspect-[21/11] min-h-[220px] w-full bg-white sm:aspect-[2.5/1] md:aspect-[21/9]">
            {/* SSR + first paint — visible before client carousel hydrates (fixes blank mobile hero). */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HOME_HERO_SLIDES[0]!.src}
              alt={HOME_HERO_SLIDES[0]!.alt}
              className="absolute inset-0 z-0 h-full w-full object-cover object-center"
              fetchPriority="high"
              decoding="async"
            />
            <HomeCarousel variant="full" slides={[...HOME_HERO_SLIDES]} overlay />
          </div>
        </div>
      </section>

      <BestSellerScroller products={products} />
      <CustomizeNailsSection data={customize} />
      <WhyUs />
      <SocialProof />
      <Reviews />
    </>
  );
}
