"use client";

import { CollectionCard } from "@/components/collections/CollectionCard";
import { CollectionCardRevealProvider } from "@/components/collections/collection-card-reveal-context";

export type CollectionGridItem = {
  _id: string;
  title: string;
  slug: string;
  image: string;
  hoverImage?: string;
  count: number;
};

export function CollectionsGrid({ items }: { items: CollectionGridItem[] }) {
  return (
    <CollectionCardRevealProvider>
      <div className="mt-12 grid gap-12 sm:grid-cols-2 sm:gap-10 lg:grid-cols-3 lg:gap-12">
        {items.map((c) => (
          <CollectionCard
            key={c._id}
            id={c._id}
            title={c.title}
            image={c.image}
            hoverImage={c.hoverImage}
            count={c.count}
            href={`/collections/${encodeURIComponent(c.slug)}`}
          />
        ))}
      </div>
    </CollectionCardRevealProvider>
  );
}
