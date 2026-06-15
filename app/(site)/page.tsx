import { preload } from "react-dom";
import { HomeHeroPreload } from "@/components/home/HomeHeroPreload";
import { HOME_HERO } from "@/lib/home-hero-slides";
import { WhyUs } from "@/components/home/WhyUs";
import { SocialProof } from "@/components/home/SocialProof";
import { SizingGuideBanner } from "@/components/home/SizingGuideBanner";
import { Reviews } from "@/components/home/Reviews";
import { BestSellerScroller } from "@/components/home/BestSellerScroller";
import { CustomNailDesignSection } from "@/components/home/CustomNailDesignSection";
import { HomeResponsiveHero } from "@/components/home/HomeResponsiveHero";
import { getHomeBestSellerProducts } from "@/lib/data/products";
import type { ProductCardProduct } from "@/components/shop/ProductCard";
import { clientProductToCard } from "@/lib/product-card-map";

/** ISR for the route shell; best-seller rows use `unstable_noStore` in `getHomeBestSellerProducts` so picks stay fresh. */
export const revalidate = 120;

function mapProducts(docs: Awaited<ReturnType<typeof getHomeBestSellerProducts>>): ProductCardProduct[] {
  return docs.map((p) => clientProductToCard(p));
}

export default async function HomePage() {
  preload(HOME_HERO.mobile.src, { as: "image", fetchPriority: "high" });

  const featured = await getHomeBestSellerProducts(24);
  const products = mapProducts(featured);

  return (
    <>
      <HomeHeroPreload />
      <HomeResponsiveHero />
      <BestSellerScroller products={products} />
      <CustomNailDesignSection />
      <WhyUs />
      <SocialProof />
      <SizingGuideBanner />
      <Reviews />
    </>
  );
}
