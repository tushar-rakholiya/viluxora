"use client";

import Image from "next/image";
import { isProductImageUnoptimized } from "@/lib/product-images";

type Props = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
};

/** Product media: native img for local/http paths so fill + onLoad stay reliable. */
export function ProductDisplayImage({
  src,
  alt,
  className = "object-cover",
  sizes = "100vw",
  priority = false,
  loading,
}: Props) {
  if (isProductImageUnoptimized(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={`absolute inset-0 h-full w-full ${className}`}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        loading={loading ?? (priority ? "eager" : "lazy")}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      className={className}
      sizes={sizes}
      priority={priority}
      loading={loading}
    />
  );
}
