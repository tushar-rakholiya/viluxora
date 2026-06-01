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
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 sm:bottom-5">
          {slides.map((s, i) => (
            <span
              key={s.id}
              className={`h-1.5 rounded-full transition-all duration-300 sm:h-2 ${
                i === idx % count ? "w-6 bg-[#5c6348] sm:w-8" : "w-1.5 bg-[#5c6348]/35 sm:w-2"
              }`}
              aria-hidden
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function CustomizeNailsCopy({ priceLabel }: { priceLabel: string }) {
  return (
    <div className="text-center">
      <h2 className="font-[family-name:var(--font-display)] text-[1.65rem] font-semibold leading-tight tracking-tight text-[#5c6348] sm:text-3xl lg:text-[2.5rem]">
        Design Your Dream Nails
      </h2>
      <p className="mx-auto mt-2 max-w-md text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3f3558]/75 sm:mt-3 sm:text-xs lg:text-[13px]">
        Custom-made press-on nails crafted just for you
      </p>
      <p className="mx-auto mt-4 inline-block rounded-lg border border-[#5c6348]/35 px-4 py-2 text-sm font-semibold text-[#5c6348] sm:px-5 sm:py-2.5 sm:text-base">
        Price just starting from ₹{priceLabel}/-
      </p>
      <a
        href={WHATSAPP_HREF}
        target="_blank"
        rel="noopener noreferrer"
        className="mx-auto mt-4 flex w-full max-w-sm flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-[#5c6348]/40 bg-white px-5 py-3.5 text-center shadow-sm transition hover:border-[#5c6348]/60 hover:shadow-md active:scale-[0.99] sm:mt-6 sm:max-w-md sm:px-6 sm:py-4 lg:max-w-lg"
      >
        <span className="text-base font-bold tracking-wide text-[#2B2B2B] sm:text-lg">BOOK NOW</span>
        <span className="flex items-center justify-center gap-2 text-sm font-medium text-[#25D366] sm:text-base">
          <WhatsAppIcon className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
          +91 {WHATSAPP_DISPLAY}
        </span>
      </a>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#3f3558]/60 sm:mt-5 sm:text-sm">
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
    <section className="bg-white py-4 sm:py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* One layout for mobile + PC: centered image, then copy (scales up on desktop) */}
        <div className="mx-auto flex w-full max-w-sm flex-col sm:max-w-xl md:max-w-2xl lg:max-w-[42rem]">
          <motion.div
            className="relative aspect-[4/5] w-full min-h-[220px] overflow-hidden rounded-xl bg-[#faf8f6] sm:min-h-[320px] sm:rounded-2xl lg:min-h-[480px] lg:aspect-[4/5]"
            initial={false}
          >
            <CustomizeImageCarousel
              slides={slides}
              className="relative h-full w-full"
              imageClassName="object-cover object-center"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 672px, 768px"
              priorityFirst
            />
          </motion.div>

          <div className="px-1 py-5 sm:px-2 sm:py-8 lg:py-10">
            <CustomizeNailsCopy priceLabel={priceLabel} />
          </div>
        </div>
      </div>
    </section>
  );
}
