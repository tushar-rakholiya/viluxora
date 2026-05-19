"use client";

import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
};

/** Hero LCP: optimized Next image for local assets; native img only for external URLs. */
export function HeroSlideImage({ src, alt, priority = false, className = "object-cover object-center" }: Props) {
  const external = src.startsWith("http");

  if (external) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={`absolute inset-0 h-full w-full ${className}`}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        loading={priority ? "eager" : "lazy"}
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
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      quality={priority ? 82 : 75}
    />
  );
}
