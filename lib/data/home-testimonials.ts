import { prisma } from "@/lib/prisma";

export type HomeTestimonialDTO = {
  id: string;
  quote: string;
  author: string;
  image: string;
  stars: number;
  date?: string;
};

const FALLBACK_IMAGES = {
  a: "/home/reviews/sample-product.png",
  b: "https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=900&q=85",
  c: "https://images.unsplash.com/photo-1519014816548-bf6898332099?auto=format&fit=crop&w=900&q=85",
  d: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85",
} as const;

/** Used when the DB is empty or unavailable — matches homepage mockup copy. */
export const FALLBACK_HOME_TESTIMONIALS: HomeTestimonialDTO[] = [
  {
    id: "fallback-1",
    quote:
      "Hands Down The Best Press-On Nails I've Ever Used. Super Comfortable, Long-Lasting And Looks Like Salon Quality!",
    author: "Mahek Shah",
    date: "5 May, 2026",
    image: FALLBACK_IMAGES.a,
    stars: 5,
  },
  {
    id: "fallback-2",
    quote:
      "Absolutely obsessed with these nails 😍 The quality feels super premium and the finish looks exactly like salon nails. Everyone keeps asking where I got them from! 💕",
    author: "Mahek J.",
    image: FALLBACK_IMAGES.b,
    stars: 5,
  },
  {
    id: "fallback-3",
    quote: "Lightweight and comfortable through long event days. Packaging feels premium too.",
    author: "Ishita R.",
    image: FALLBACK_IMAGES.c,
    stars: 5,
  },
  {
    id: "fallback-4",
    quote: "Friday-night glam in minutes. The rose-gold details match my jewelry perfectly.",
    author: "Mehak A.",
    image: FALLBACK_IMAGES.d,
    stars: 5,
  },
];

function formatReviewDate(value: Date): string {
  return value.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export async function getHomeTestimonials(): Promise<HomeTestimonialDTO[]> {
  try {
    const featuredReviews = await prisma.review
      .findMany({
        where: { approved: true },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        take: 12,
      })
      .catch(() => []);

    const rows = await prisma.homeTestimonial.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    const fromCurated = rows.map((r) => ({
      id: r.id,
      quote: r.quote,
      author: r.author,
      image: r.image,
      stars: Math.min(5, Math.max(1, r.stars)),
    }));

    const fromReviews = featuredReviews.map((r) => ({
      id: `review-${r.id}`,
      quote: r.comment,
      author: r.anonymous ? "Anonymous" : r.displayName?.trim() || "Customer",
      image: r.image || FALLBACK_IMAGES.a,
      stars: Math.min(5, Math.max(1, r.rating)),
      date: formatReviewDate(r.createdAt),
    }));

    const merged = [...fromReviews, ...fromCurated];
    if (merged.length === 0) return FALLBACK_HOME_TESTIMONIALS;
    return merged.slice(0, 12);
  } catch {
    return FALLBACK_HOME_TESTIMONIALS;
  }
}
