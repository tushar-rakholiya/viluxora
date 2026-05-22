"use client";

import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  priority?: boolean;
  eager?: boolean;
  className?: string;
};

/**
 * Hero slides — always via Next/Image (responsive WebP, no multi‑MB raw JPEG decode).
 */
export function HeroSlideImage({
  src,
  alt,
  priority = false,
  eager = false,
  className = "object-cover object-center",
}: Props) {
  const highFetch = priority || eager;

  return (
    <Image
      src={src}
      alt={alt}
      fill
      className={className}
      sizes="100vw"
      priority={priority}
      loading={highFetch ? "eager" : "lazy"}
      fetchPriority={highFetch ? "high" : "auto"}
      quality={priority ? 80 : 72}
      data-hero-lcp={priority ? "" : undefined}
    />
  );
}
