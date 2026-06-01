"use client";

import Image from "next/image";

/** Admin-pasted CDN URLs — bypass Next optimizer and avoid hotlink referrer blocks. */
export function isRemoteCmsImage(src: string) {
  return /^https?:\/\//i.test(src.trim());
}

type Props = {
  src: string;
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
};

export function CmsFillImage({ src, alt, className, sizes, priority }: Props) {
  const remote = isRemoteCmsImage(src);
  return (
    <Image
      src={src}
      alt={alt}
      fill
      className={className}
      sizes={sizes}
      priority={priority}
      unoptimized={remote}
      referrerPolicy={remote ? "no-referrer" : undefined}
    />
  );
}
