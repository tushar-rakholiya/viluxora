import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCustomerAuth } from "@/lib/require-customer-auth";
import { prisma } from "@/lib/prisma";
import { getProductBySlug } from "@/lib/data/products";
import { clientProductToCard } from "@/lib/product-card-map";
import { productToClient } from "@/lib/serialize";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";
import { vxPageShell } from "@/lib/storefront-classes";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: product.images[0]
      ? { images: [{ url: product.images[0], alt: product.name }] }
      : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  await requireCustomerAuth(`/product/${slug}`);
  const p = await getProductBySlug(slug);
  if (!p) notFound();

  const relatedIds = (p.relatedProductIds ?? []).filter(Boolean).slice(0, 8);

  let relatedRaw =
    relatedIds.length > 0
      ? await prisma.product.findMany({ where: { id: { in: relatedIds } } }).catch(() => [])
      : [];

  if (relatedRaw.length === 0) {
    relatedRaw = await prisma.product
      .findMany({
        where: {
          NOT: { slug },
          category: p.category,
        },
        take: 5,
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []);
  }

  const relatedCards = relatedRaw.map((r) => clientProductToCard(productToClient(r)));

  const revRows = await prisma.review
    .findMany({
      where: { productId: p._id, approved: true },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: { user: { select: { name: true } } },
    })
    .catch(() => []);

  const initialReviews = revRows.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
    authorName: r.anonymous ? "Anonymous" : r.displayName?.trim() || r.user?.name?.trim() || "Customer",
    image: r.image ?? null,
  }));

  return (
    <div className={`${vxPageShell} py-5 sm:py-6`}>
      <ProductDetailClient product={p} relatedCards={relatedCards} initialReviews={initialReviews} />
      <p className="mx-auto max-w-[min(100%,1360px)] px-3 pb-6 text-center text-sm text-[#3f3558]/55 sm:px-4 lg:px-5">
        <Link href="/shop" className="font-medium text-[#FF3E6C] hover:underline">
          Continue shopping
        </Link>
      </p>
    </div>
  );
}
