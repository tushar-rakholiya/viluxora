"use client";

import Image from "next/image";
import Link from "next/link";
import type { ProductCardProduct } from "@/components/shop/ProductCard";
import { ScrollRevealList } from "@/components/motion/ScrollReveal";
import { formatRsInr } from "@/lib/format";

export function RelatedProductsStrip({ items }: { items: ProductCardProduct[] }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-10 border-t border-[#eeeeee] bg-white px-3 py-10 sm:px-4 lg:mt-12 lg:px-5">
      <h2 className="text-center font-[family-name:var(--font-ui)] text-xl font-semibold tracking-tight text-[#111111] sm:text-2xl">
        You Might Also Like
      </h2>
      <ScrollRevealList
        className="mx-auto mt-8 grid w-full max-w-[min(100%,1360px)] grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 md:gap-x-5 lg:grid-cols-5"
        staggerChildren={0.08}
      >
        {items.slice(0, 5).map((p) => {
          const src = (p.images?.[0] ?? "").trim() || "/logo-viluxora.svg";
          const remote = src.startsWith("http");
          return (
            <Link
              key={p._id}
              href={`/product/${encodeURIComponent(p.slug)}`}
              className="group flex min-w-0 flex-col items-center text-center"
            >
              <div className="relative mb-3 aspect-square w-full max-w-full overflow-hidden rounded-xl bg-[#fafafa]">
                <Image
                  src={src}
                  alt={p.name}
                  fill
                  className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  sizes="(max-width:640px) 45vw, 200px"
                  unoptimized={remote}
                />
              </div>
              <p className="font-[family-name:var(--font-ui)] text-sm font-medium text-[#111111] line-clamp-2">
                {p.name}
              </p>
              <p className="mt-2 font-[family-name:var(--font-ui)] text-sm tabular-nums font-semibold text-[#111111]/80">
                {formatRsInr(p.price).replace("Rs.", "Rs.")}
              </p>
            </Link>
          );
        })}
      </ScrollRevealList>
    </section>
  );
}
