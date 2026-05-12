import { TrustBar } from "@/components/home/TrustBar";
import { WhyUs } from "@/components/home/WhyUs";
import { SocialProof } from "@/components/home/SocialProof";
import { Reviews } from "@/components/home/Reviews";
import { BestSellerScroller } from "@/components/home/BestSellerScroller";
import { CustomizeNailsSection } from "@/components/home/CustomizeNailsSection";
import { HomeCarousel } from "@/components/home/HomeCarousel";
import { getFeaturedProducts } from "@/lib/data/products";
import type { ProductCardProduct } from "@/components/shop/ProductCard";
import { clientProductToCard } from "@/lib/product-card-map";

/** Cache homepage data briefly — faster repeat loads; social tiles / featured refresh within 2 min. */
export const revalidate = 120;

function mapProducts(docs: Awaited<ReturnType<typeof getFeaturedProducts>>): ProductCardProduct[] {
  return docs.map((p) => clientProductToCard(p));
}

export default async function HomePage() {
  const featured = await getFeaturedProducts(8);
  const products = mapProducts(featured);

  return (
    <>
      <section className="w-full bg-white">
        <div className="relative w-full">
          <HomeCarousel
            variant="full"
            slides={[
              {
                src: "/home/home-hero.jpeg",
                alt: "Vi.Luxora — luxury handcrafted press-on nails",
              },
              {
                src: "/home/home-hero-2.jpeg",
                alt: "Vi.Luxora — offer banner",
              },
            ]}
          />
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
