import { prisma } from "@/lib/prisma";
import { HomeTestimonialsAdminClient } from "@/components/admin/HomeTestimonialsAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminBeautySayPage() {
  let rows: Awaited<ReturnType<typeof prisma.homeTestimonial.findMany>> = [];
  try {
    rows = await prisma.homeTestimonial.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
  } catch {
    rows = [];
  }

  const initial = rows.map((r) => ({
    _id: r.id,
    quote: r.quote,
    author: r.author,
    image: r.image,
    stars: r.stars,
    sortOrder: r.sortOrder,
  }));

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Beauty testimonials
      </h1>
      <p className="mt-2 text-sm text-white/60">Home — &ldquo;What Our Beauties Say&rdquo;</p>
      <HomeTestimonialsAdminClient initial={initial} />
    </div>
  );
}
