"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCollectionCardReveal } from "@/components/collections/collection-card-reveal-context";

export function CollectionCard({
  id,
  title,
  image,
  hoverImage,
  href,
  count,
}: {
  id: string;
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

  const revealCtx = useCollectionCardReveal();
  const [touchUi, setTouchUi] = useState(false);
  const [altImageVisible, setAltImageVisible] = useState(false);
  const altTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isRevealed = revealCtx ? revealCtx.activeId === id : false;

  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    const sync = () => setTouchUi(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (altTimerRef.current) {
      clearTimeout(altTimerRef.current);
      altTimerRef.current = null;
    }

    if (!hasHover) {
      setAltImageVisible(false);
      return;
    }

    if (!touchUi) {
      setAltImageVisible(false);
      return;
    }

    if (!isRevealed) {
      setAltImageVisible(false);
      return;
    }

    altTimerRef.current = setTimeout(() => setAltImageVisible(true), 50);
    return () => {
      if (altTimerRef.current) clearTimeout(altTimerRef.current);
    };
  }, [isRevealed, hasHover, touchUi]);

  const showAltImage = hasHover && touchUi && altImageVisible;

  const imageFadeClass =
    "transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:duration-500";

  return (
    <Link
      href={href}
      prefetch={false}
      data-collection-card={id}
      className="group block outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/30 focus-visible:ring-offset-2"
    >
      <div>
        <div className="relative mx-auto aspect-square w-full max-w-[360px] overflow-hidden rounded-2xl bg-[#f8f8f8]">
          <Image
            src={image}
            alt={title}
            fill
            className={`object-cover object-center ${imageFadeClass} ${
              hasHover
                ? showAltImage
                  ? "opacity-0"
                  : "opacity-100 lg:group-hover:opacity-0"
                : "opacity-100 lg:group-hover:scale-[1.02]"
            }`}
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 28vw"
            unoptimized={remote1}
          />
          {hasHover ? (
            <Image
              src={hover!}
              alt=""
              fill
              className={`absolute inset-0 object-cover object-center ${imageFadeClass} ${
                showAltImage ? "opacity-100" : "opacity-0 lg:group-hover:opacity-100"
              }`}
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
