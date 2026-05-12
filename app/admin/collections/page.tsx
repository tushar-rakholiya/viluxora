import { prisma } from "@/lib/prisma";
import { CollectionsAdminClient, type AdminCollectionRow } from "@/components/admin/CollectionsAdminClient";
import { collectionImageList } from "@/lib/collection-images";

export default async function AdminCollectionsPage() {
  let initial: AdminCollectionRow[] = [];
  try {
    const docs = await prisma.collection.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      include: { products: { select: { productId: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } },
    });
    initial = docs.map((d) => {
      const imgs = collectionImageList(d);
      return {
        _id: d.id,
        title: d.title,
        slug: d.slug,
        images: imgs,
        image: imgs[0] ?? d.image,
        hoverImage: imgs[1] ?? "",
        description: d.description ?? "",
        shopCategory: d.shopCategory,
        sortOrder: d.sortOrder,
        productIds: d.products.map((p) => p.productId),
      };
    });
  } catch {
    /* empty */
  }

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Collections
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-white/60">
        Cards on <code className="text-white/80">/collections</code> — each links to Shop All filtered by the
        category you set (match your product categories).
      </p>
      <CollectionsAdminClient initial={initial} />
    </div>
  );
}
