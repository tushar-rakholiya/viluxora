"use client";

import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  priority?: boolean;
  /** Preload + eager fetch (e.g. second hero slide). */
  eager?: boolean;
  className?: string;
};

const LOCAL_HERO_PREFIX = /^\/(home|brand)\//;

/**
 * Hero LCP: local files use native img (no optimizer wait on first visit).
 * Remote URLs use Next Image when needed.
 */
export function HeroSlideImage({
  src,
  alt,
  priority = false,
  eager = false,
  className = "object-cover object-center",
}: Props) {
  const external = src.startsWith("http");
  const highFetch = priority || eager;
  const useNative = !external && LOCAL_HERO_PREFIX.test(src);

  if (useNative) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        data-hero-lcp={priority ? "" : undefined}
        className={`absolute inset-0 h-full w-full ${className}`}
        decoding={priority ? "sync" : "async"}
        fetchPriority={highFetch ? "high" : "auto"}
        loading={highFetch ? "eager" : "lazy"}
      />
    );
  }

  if (external) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={`absolute inset-0 h-full w-full ${className}`}
        decoding="async"
        fetchPriority={highFetch ? "high" : "auto"}
        loading={highFetch ? "eager" : "lazy"}
      />
    );
  }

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
      quality={priority ? 78 : 72}
    />
  );
}
