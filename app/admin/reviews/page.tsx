import { prisma } from "@/lib/prisma";
import { ReviewsAdminClient } from "@/components/admin/ReviewsAdminClient";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  type Row = Prisma.ReviewGetPayload<{
    include: { product: { select: { name: true; slug: true } } };
  }>;

  let rows: Row[] = [];
  try {
    rows = await prisma.review.findMany({
      orderBy: [{ approved: "asc" }, { createdAt: "desc" }],
      take: 200,
      include: { product: { select: { name: true, slug: true } } },
    });
  } catch {
    rows = [];
  }

  const initial = rows.map((r) => ({
    id: r.id,
    productId: r.productId,
    productName: r.product.name,
    productSlug: r.product.slug,
    rating: r.rating,
    comment: r.comment,
    email: r.email,
    displayName: r.displayName,
    anonymous: r.anonymous,
    image: r.image ?? null,
    approved: r.approved,
    featureRequested: r.featureRequested,
    featured: r.featured,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Product reviews
      </h1>
      <p className="mt-2 text-sm text-white/60">Approve and feature customer reviews.</p>
      <ReviewsAdminClient initial={initial} />
    </div>
  );
}

