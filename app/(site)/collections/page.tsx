import Link from "next/link";
import { requireCustomerAuth } from "@/lib/require-customer-auth";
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
  await requireCustomerAuth("/collections");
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
    <div className={`${vxPageShell} bg-white py-12 sm:py-16`}>
      <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-5">
        <nav aria-label="Breadcrumb" className="flex justify-center">
          <ol className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#111111]">
            <li>
              <Link href="/" className="transition hover:text-[#FF3E6C] hover:underline underline-offset-4">
                Home
              </Link>
            </li>
            <li aria-hidden className="text-[#111111]/35">
              ›
            </li>
            <li className="text-[#111111]/80">Our collection</li>
          </ol>
        </nav>

        <h1 className="mt-8 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-[#111111] sm:text-5xl">
          Category
        </h1>

        {items.length === 0 ? (
          <p className="mt-16 py-8 text-center text-sm text-[#111111]/55">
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
