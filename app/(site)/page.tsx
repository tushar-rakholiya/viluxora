import { preload } from "react-dom";
import { HomeHeroPreload } from "@/components/home/HomeHeroPreload";
import { TrustBar } from "@/components/home/TrustBar";
import { HOME_HERO_SLIDES } from "@/lib/home-hero-slides";
import { WhyUs } from "@/components/home/WhyUs";
import { SocialProof } from "@/components/home/SocialProof";
import { Reviews } from "@/components/home/Reviews";
import { BestSellerScroller } from "@/components/home/BestSellerScroller";
import { CustomizeNailsSection } from "@/components/home/CustomizeNailsSection";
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
  preload(HOME_HERO_SLIDES[1]!.src, { as: "image", fetchPriority: "high" });

  const featured = await getHomeBestSellerProducts(24);
  const products = mapProducts(featured);

  return (
    <>
      <HomeHeroPreload />
      <section className="w-full bg-white">
        <div className="relative w-full">
          <HomeCarousel variant="full" slides={[...HOME_HERO_SLIDES]} />
        </div>
      </section>

      <TrustBar />
      <BestSellerScroller products={products} />
      <CustomizeNailsSection />
      <WhyUs />
      <SocialProof />
      <Reviews />
    </>
  );
}
