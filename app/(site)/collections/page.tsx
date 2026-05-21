import { prisma } from "@/lib/prisma";
import { CollectionCard } from "@/components/collections/CollectionCard";
import { collectionImageList } from "@/lib/collection-images";
import { vxPageShell } from "@/lib/storefront-classes";

/** List must hit the DB on each request — otherwise build-time prerender caches “no collections” forever. */
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Collections",
  description: "Browse Vi.Luxora collections — managed from the admin panel.",
};

export default async function CollectionsPage() {
  let items: Array<{
    _id: string;
    title: string;
    slug: string;
    image: string;
    hoverImage?: string;
    count: number;
  }> = [];

  try {
    const raw = await prisma.collection.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      include: { _count: { select: { products: true } } },
    });
    items = raw.map((c) => {
      const imgs = collectionImageList(c);
      return {
        _id: c.id,
        title: c.title,
        slug: c.slug,
        image: imgs[0] ?? c.image ?? "/logo-viluxora.svg",
        hoverImage: imgs[1],
        count: c._count.products,
      };
    });
  } catch {
    /* empty */
  }

  return (
    <div className={`${vxPageShell} bg-white py-8 sm:py-10`}>
      <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-5">
        {items.length === 0 ? (
          <p className="mt-8 py-8 text-center text-sm text-[#111111]/55">
            No collections yet — add them under Admin → Collections.
          </p>
        ) : (
          <div className="mt-12 grid gap-12 sm:grid-cols-2 sm:gap-10 lg:grid-cols-3 lg:gap-12">
            {items.map((c) => (
              <CollectionCard
                key={c._id}
                title={c.title}
                image={c.image}
                hoverImage={c.hoverImage}
                count={c.count}
                href={`/collections/${encodeURIComponent(c.slug)}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
