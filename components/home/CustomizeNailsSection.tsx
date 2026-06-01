"use client";

import Link from "next/link";
import { CmsFillImage } from "@/components/ui/CmsFillImage";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { WHATSAPP_HREF, WHATSAPP_DISPLAY } from "@/lib/site";
import { LUX_EASE_OUT } from "@/lib/motion-presets";
import type { HomeCustomizeDTO } from "@/lib/data/home-customize-constants";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function CustomizeImageCarousel({
  slides,
  className,
  imageClassName,
  sizes,
  priorityFirst = false,
}: {
  slides: HomeCustomizeDTO["slides"];
  className?: string;
  imageClassName?: string;
  sizes: string;
  priorityFirst?: boolean;
}) {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const count = slides.length;
  const active = useMemo(() => slides[idx % count]!, [slides, idx, count]);

  useEffect(() => {
    if (reduce || count <= 1) return;
    const t = window.setInterval(() => setIdx((v) => (v + 1) % count), 3200);
    return () => window.clearInterval(t);
  }, [reduce, count]);

  if (count === 1) {
    const only = slides[0]!;
    return (
      <div className={className}>
        <CmsFillImage
          src={only.src}
          alt={only.alt}
          className={imageClassName}
          sizes={sizes}
          priority={priorityFirst}
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active.id}
          initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.75, ease: LUX_EASE_OUT }}
          className="absolute inset-0"
        >
          <CmsFillImage
            src={active.src}
            alt={active.alt}
            className={imageClassName}
            sizes={sizes}
            priority={priorityFirst && idx === 0}
          />
        </motion.div>
      </AnimatePresence>
      {count > 1 ? (
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 sm:bottom-4">
          {slides.map((s, i) => (
            <span
              key={s.id}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === idx % count ? "w-6 bg-[#5c6348]" : "w-1.5 bg-[#5c6348]/35"
              }`}
              aria-hidden
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function CustomizeNailsCopy({
  priceLabel,
  align = "center",
}: {
  priceLabel: string;
  align?: "center" | "left";
}) {
  const centered = align === "center";

  return (
    <div className={centered ? "text-center" : "text-center md:text-left"}>
      <h2
        className={`font-[family-name:var(--font-display)] font-semibold leading-tight tracking-tight text-[#5c6348] ${
          centered
            ? "text-[1.65rem]"
            : "text-3xl sm:text-4xl lg:text-[2.65rem]"
        }`}
      >
        Design Your Dream Nails
      </h2>
      <p
        className={`mt-2 font-semibold uppercase tracking-[0.18em] text-[#3f3558]/75 ${
          centered ? "mx-auto max-w-sm text-[11px]" : "max-w-md text-xs sm:text-[13px]"
        }`}
      >
        Custom-made press-on nails crafted just for you
      </p>
      <p
        className={`mt-4 inline-block rounded-lg border border-[#5c6348]/35 px-4 py-2 font-semibold text-[#5c6348] ${
          centered ? "text-sm" : "text-sm sm:text-base"
        }`}
      >
        Price just starting from ₹{priceLabel}/-
      </p>
      <a
        href={WHATSAPP_HREF}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-4 flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-[#5c6348]/40 bg-white px-5 py-3.5 shadow-sm transition hover:border-[#5c6348]/60 hover:shadow-md active:scale-[0.99] ${
          centered ? "mx-auto w-full max-w-sm" : "mx-auto w-full max-w-md md:mx-0 md:max-w-sm"
        } ${centered ? "text-center" : "text-center md:text-left"}`}
      >
        <span className={`font-bold tracking-wide text-[#2B2B2B] ${centered ? "text-base" : "text-lg"}`}>
          BOOK NOW
        </span>
        <span className="flex items-center justify-center gap-2 text-sm font-medium text-[#25D366] md:justify-start">
          <WhatsAppIcon className="h-5 w-5 shrink-0" />
          +91 {WHATSAPP_DISPLAY}
        </span>
      </a>
      <div
        className={`mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#3f3558]/60 ${
          centered ? "justify-center" : "justify-center md:justify-start"
        }`}
      >
        <Link href="https://viluxora.in" className="hover:text-[#FF3E6C]">
          viluxora.in
        </Link>
        <span aria-hidden>·</span>
        <a
          href="https://instagram.com/vi.luxora"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#FF3E6C]"
        >
          @vi.luxora
        </a>
      </div>
    </div>
  );
}

export function CustomizeNailsSection({ data }: { data: HomeCustomizeDTO }) {
  const { slides, priceStarting } = data;
  const priceLabel = priceStarting.toLocaleString("en-IN");

  return (
    <section className="bg-white py-4 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* Mobile — stacked (unchanged intent) */}
        <div className="sm:hidden">
          <motion.div
            className="relative mx-auto aspect-[4/5] w-full max-w-sm min-h-[220px] overflow-hidden rounded-xl bg-[#faf8f6]"
            initial={false}
          >
            <CustomizeImageCarousel
              slides={slides}
              className="relative h-full w-full"
              imageClassName="object-cover object-center"
              sizes="100vw"
              priorityFirst
            />
          </motion.div>
          <div className="px-1 py-5">
            <CustomizeNailsCopy priceLabel={priceLabel} align="center" />
          </div>
        </div>

        {/* Desktop / tablet — same content as mobile, side-by-side for wide screens */}
        <div className="hidden sm:grid sm:grid-cols-1 md:grid-cols-2 md:items-center md:gap-10 lg:gap-14">
          <motion.div
            className="relative mx-auto aspect-[4/3] w-full max-h-[min(480px,52vh)] overflow-hidden rounded-2xl bg-[#faf8f6] ring-1 ring-[#5c6348]/10 md:max-h-none md:aspect-[5/4] lg:aspect-[4/3]"
            initial={false}
          >
            <CustomizeImageCarousel
              slides={slides}
              className="relative h-full w-full"
              imageClassName="object-contain object-center p-4 sm:p-6 lg:p-8"
              sizes="(max-width: 1024px) 50vw, 560px"
              priorityFirst
            />
          </motion.div>

          <div className="mt-8 px-2 md:mt-0 md:px-0">
            <CustomizeNailsCopy priceLabel={priceLabel} align="left" />
          </div>
        </div>
      </div>
    </section>
  );
}
