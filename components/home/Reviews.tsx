import { getHomeTestimonials } from "@/lib/data/home-testimonials";
import { ReviewsCarousel } from "@/components/home/ReviewsCarousel";

export async function Reviews() {
  const items = await getHomeTestimonials();
  return <ReviewsCarousel items={items} />;
}
