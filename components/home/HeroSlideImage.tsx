"use client";

type Props = {
  src: string;
  alt: string;
  priority?: boolean;
  eager?: boolean;
  className?: string;
  onLoad?: () => void;
};

/** Optimized WebP — native img for instant paint on mobile (no client Image optimizer wait). */
export function HeroSlideImage({
  src,
  alt,
  priority = false,
  eager = false,
  className = "object-cover object-center",
  onLoad,
}: Props) {
  const highFetch = priority || eager;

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
      onLoad={onLoad}
    />
  );
}
