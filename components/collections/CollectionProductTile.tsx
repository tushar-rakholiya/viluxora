"use client";

import Image from "next/image";
import Link from "next/link";
import type { ProductCardProduct } from "@/components/shop/ProductCard";

export function CollectionProductTile({ product }: { product: ProductCardProduct }) {
  const imgs = product.images ?? [];
  const primary = imgs[0] ?? "/logo-viluxora.svg";
  const remote = primary.startsWith("http");

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-white">
        <Image
          src={primary}
          alt={product.name}
          fill
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          loading="lazy"
          unoptimized={remote}
        />
      </div>
      <div className="p-4 text-center">
        <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#2B2B2B] line-clamp-2">
          {product.name}
        </p>
      </div>
    </Link>
  );
}

