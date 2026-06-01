"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { WHATSAPP_HREF, WHATSAPP_DISPLAY } from "@/lib/site";
import { LUX_EASE_OUT } from "@/lib/motion-presets";

const slides = [
  { src: "/home/customize/nails-customization-1.jpg", alt: "Design your dream nails — blue set" },
  { src: "/home/customize/nails-customization-2.jpg", alt: "Design your dream nails — green set" },
];

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function MobileNailReveal() {
  const reduce = useReducedMotion();
  const [showSecond, setShowSecond] = useState(reduce);

  useEffect(() => {
    if (reduce) {
      setShowSecond(true);
      return;
    }
    setShowSecond(false);
    const t = window.setTimeout(() => setShowSecond(true), 750);
    return () => window.clearTimeout(t);
  }, [reduce]);

  return (
    <div className="grid grid-cols-2 gap-2">
      <motion.div
        className="relative aspect-[4/5] min-h-[168px] overflow-hidden"
        initial={reduce ? false : { opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: LUX_EASE_OUT }}
      >
        <Image
          src={slides[0]!.src}
          alt={slides[0]!.alt}
          fill
          className="object-cover object-[88%_center]"
          sizes="50vw"
          priority
        />
      </motion.div>
      <motion.div
        className="relative aspect-[4/5] min-h-[168px] overflow-hidden"
        initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
        animate={showSecond ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.55, ease: LUX_EASE_OUT }}
      >
        <Image
          src={slides[1]!.src}
          alt={slides[1]!.alt}
          fill
          className="object-cover object-[88%_center]"
          sizes="50vw"
        />
      </motion.div>
    </div>
  );
}

export function CustomizeNailsSection() {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);

  const active = useMemo(() => slides[idx % slides.length]!, [idx]);

  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setIdx((v) => (v + 1) % slides.length), 3200);
    return () => window.clearInterval(t);
  }, [reduce]);

  return (
    <section className="bg-white py-4 sm:py-12">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* Mobile — stacked, larger image + readable copy (no ultra-wide letterboxing) */}
        <div className="sm:hidden">
          <MobileNailReveal />

          <div className="px-1 py-5 text-center">
            <h2 className="font-[family-name:var(--font-display)] text-[1.65rem] font-semibold leading-tight tracking-tight text-[#5c6348]">
              Design Your Dream Nails
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3f3558]/75">
              Custom-made press-on nails crafted just for you
            </p>
            <p className="mx-auto mt-4 inline-block rounded-lg border border-[#5c6348]/35 px-4 py-2 text-sm font-semibold text-[#5c6348]">
              Price just starting from ₹699/-
            </p>
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="mx-auto mt-4 flex w-full max-w-sm flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-[#5c6348]/40 bg-white px-5 py-3.5 text-center shadow-sm transition active:scale-[0.99]"
            >
              <span className="text-base font-bold tracking-wide text-[#2B2B2B]">BOOK NOW</span>
              <span className="flex items-center gap-2 text-sm font-medium text-[#25D366]">
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                +91 {WHATSAPP_DISPLAY}
              </span>
            </a>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#3f3558]/60">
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
        </div>

        {/* Desktop / tablet — full-width promo banner */}
        <div className="relative hidden sm:block">
          <div className="relative aspect-[21/9] w-full overflow-hidden rounded-2xl">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.src}
                initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 1.01 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.995 }}
                transition={{ duration: 0.8, ease: LUX_EASE_OUT }}
                className="absolute inset-0"
              >
                <Image
                  src={active.src}
                  alt={active.alt}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 1200px"
                  priority={idx === 0}
                />
              </motion.div>
            </AnimatePresence>

            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Book now on WhatsApp +91 ${WHATSAPP_DISPLAY}`}
              className="absolute left-[5%] top-[64%] h-[18%] w-[32%] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/40"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
