import { prisma } from "@/lib/prisma";

export type HomeTestimonialDTO = {
  id: string;
  quote: string;
  author: string;
  image: string;
  stars: number;
};

const FALLBACK_IMAGES = {
  a: "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=85",
  b: "https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=900&q=85",
  c: "https://images.unsplash.com/photo-1519014816548-bf6898332099?auto=format&fit=crop&w=900&q=85",
  d: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85",
} as const;

/** Used when the DB is empty or unavailable — matches previous static copy + nail imagery */
export const FALLBACK_HOME_TESTIMONIALS: HomeTestimonialDTO[] = [
  {
    id: "fallback-1",
    quote:
      "The finish looks salon-grade on Zoom and in sunlight — I get asked where I did my nails.",
    author: "Aanya V.",
    image: FALLBACK_IMAGES.a,
    stars: 5,
  },
  {
    id: "fallback-2",
    quote: "Lightweight and comfortable through long event days. Packaging feels premium too.",
    author: "Ishita R.",
    image: FALLBACK_IMAGES.b,
    stars: 5,
  },
  {
    id: "fallback-3",
    quote: "Office-friendly tones without boring. Vi.Luxora is my shortcut to polished.",
    author: "Riya M.",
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

export async function getHomeTestimonials(): Promise<HomeTestimonialDTO[]> {
  try {
    /** Approved reviews appear on the homepage; `featured` boosts sort order (Admin can still pin favourites). */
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
    }));

    const merged = [...fromReviews, ...fromCurated];
    if (merged.length === 0) return FALLBACK_HOME_TESTIMONIALS;
    return merged.slice(0, 12);
  } catch {
    return FALLBACK_HOME_TESTIMONIALS;
  }
}
