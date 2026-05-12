"use client";

import Image from "next/image";
import Link from "next/link";

export function CollectionCard({
  title,
  image,
  hoverImage,
  href,
  count,
}: {
  title: string;
  image: string;
  hoverImage?: string;
  href: string;
  count: number;
}) {
  const remote1 = image.startsWith("http");
  const hover = hoverImage?.trim();
  const remote2 = hover?.startsWith("http") ?? false;
  const hasHover = Boolean(hover && hover !== image);

  return (
    <Link href={href} prefetch={false} className="group block outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/30 focus-visible:ring-offset-2">
      <div>
        <div className="relative mx-auto aspect-square w-full max-w-[360px] overflow-hidden rounded-2xl bg-[#f8f8f8]">
          <Image
            src={image}
            alt={title}
            fill
            className={`object-cover object-center transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              hasHover ? "opacity-100 group-hover:opacity-0" : "opacity-100 group-hover:scale-[1.02]"
            }`}
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 28vw"
            unoptimized={remote1}
          />
          {hasHover ? (
            <Image
              src={hover!}
              alt=""
              fill
              className="absolute inset-0 object-cover object-center opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 28vw"
              unoptimized={remote2}
            />
          ) : null}
        </div>

        <div className="mx-auto mt-5 max-w-[360px] text-center">
          <p className="font-[family-name:var(--font-ui)] text-[15px] font-bold uppercase tracking-[0.12em] text-[#111111]">
            {title}
          </p>
          <p className="mt-2 font-[family-name:var(--font-ui)] text-[12px] font-semibold uppercase tracking-[0.14em] text-[#D27D95]">
            {count} PRODUCT
          </p>
        </div>
      </div>
    </Link>
  );
}
