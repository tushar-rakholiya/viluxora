"use client";

import Image from "next/image";
import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { MagneticButton } from "@/components/ui/MagneticButton";

export type Slide = { src: string; alt: string; caption?: string };

function Chevron({ dir }: { dir: "l" | "r" }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden className="shrink-0">
      {dir === "l" ? (
        <path
          d="M14 6l-6 6 6 6"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M10 6l6 6-6 6"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

const arrowBtnClass =
  "absolute top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[#F0F0F0] bg-white/95 text-[#111111] shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur-md transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#FFD6E8] hover:bg-[#FFF3F8] hover:text-[#FF3E6C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/30";

/** Time each hero slide stays visible before auto-advancing (ms). */
const AUTO_ADVANCE_MS = 12_000;

/** Crossfade between stacked slides (seconds) — slightly longer reads smoother than a quick opacity blink. */
const HERO_CROSSFADE_SEC = 1.15;

/** If the next slide is still loading, wait up to this long before advancing anyway. */
const AUTO_ADVANCE_MAX_WAIT_MS = 4_000;

function isLocalHeroAsset(src: string) {
  return src.startsWith("/") && !src.startsWith("//");
}

export function HomeCarousel({
  slides,
  variant = "boxed",
  premiumOverlay = false,
}: {
  slides: Slide[];
  variant?: "boxed" | "full";
  /** Luxury headline + CTAs layered on full-width hero */
  premiumOverlay?: boolean;
}) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [timerEpoch, setTimerEpoch] = useState(0);
  const [loadedSrcs, setLoadedSrcs] = useState<Record<string, true>>({});
  const [failedSrcs, setFailedSrcs] = useState<Record<string, true>>({});
  const waitingForSrc = useRef<string | null>(null);
  const waitStartedAt = useRef<number>(0);

  const markLoaded = useCallback((src: string) => {
    setLoadedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
    setFailedSrcs((prev) => {
      if (!prev[src]) return prev;
      const next = { ...prev };
      delete next[src];
      return next;
    });
  }, []);

  const markFailed = useCallback((src: string) => {
    setFailedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }, []);

  /** Preload every slide up front so slide 2 is ready before the crossfade (fixes intermittent blank second hero). */
  useEffect(() => {
    const controllers: HTMLLinkElement[] = [];
    for (const s of slides) {
      if (typeof document !== "undefined") {
        const link = document.createElement("link");
        link.rel = "preload";
        link.as = "image";
        link.href = s.src;
        document.head.appendChild(link);
        controllers.push(link);
      }
      const img = new window.Image();
      img.onload = () => markLoaded(s.src);
      img.onerror = () => markFailed(s.src);
      img.src = s.src;
    }
    return () => {
      for (const link of controllers) link.remove();
    };
  }, [slides, markLoaded, markFailed]);

  const go = useCallback(
    (delta: number) => {
      setI((x) => (x + delta + slides.length * 10) % slides.length);
      setTimerEpoch((e) => e + 1);
    },
    [slides.length]
  );

  useEffect(() => {
    if (slides.length < 2) return;
    const t = window.setInterval(() => {
      setI((current) => {
        const next = (current + 1) % slides.length;
        const nextSrc = slides[next]!.src;
        if (loadedSrcs[nextSrc] || failedSrcs[nextSrc]) {
          waitingForSrc.current = null;
          return next;
        }
        const now = Date.now();
        if (waitingForSrc.current !== nextSrc) {
          waitingForSrc.current = nextSrc;
          waitStartedAt.current = now;
          return current;
        }
        if (now - waitStartedAt.current >= AUTO_ADVANCE_MAX_WAIT_MS) {
          waitingForSrc.current = null;
          return next;
        }
        return current;
      });
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(t);
  }, [slides, loadedSrcs, failedSrcs, timerEpoch]);

  if (slides.length === 0) return null;
  const slide = slides[i]!;

  /** Keep slides mounted so images load once; avoids blank wait when switching (AnimatePresence unmount was lazy-loading slide 2 on demand). */
  const stackSlides = slides.length > 1 && slides.length <= 8;

  const wrapClass =
    variant === "full"
      ? "relative w-full overflow-hidden bg-white"
      : "relative mx-auto mt-10 max-w-5xl overflow-hidden rounded-[24px] border border-[#F0F0F0] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.05)]";

  const aspectBoxClass =
    variant === "full"
      ? "aspect-[21/11] min-h-[220px] sm:aspect-[2.5/1] md:aspect-[21/9]"
      : "aspect-[21/9] min-h-[200px] md:aspect-[2.6/1]";

  const imageLayer = (s: Slide, idx: number, active: boolean) => {
    const isLoaded = !!loadedSrcs[s.src];
    const isFailed = !!failedSrcs[s.src];

    return (
    <motion.div
      key={s.src}
      initial={false}
      animate={{
        opacity: active ? 1 : 0,
        scale: reduce ? 1 : active ? 1 : 1.06,
      }}
      transition={{
        opacity: {
          duration: reduce ? 0.22 : HERO_CROSSFADE_SEC,
          ease: [0.33, 0, 0.2, 1],
        },
        scale: {
          duration: reduce ? 0.22 : HERO_CROSSFADE_SEC,
          ease: [0.33, 0, 0.2, 1],
        },
      }}
      className="absolute inset-0 will-change-[opacity,transform]"
      style={{ zIndex: active ? 2 : 1, pointerEvents: active ? "auto" : "none" }}
      aria-hidden={!active}
    >
      {active && !isLoaded && !isFailed ? (
        <div
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#FFF3F8] via-white to-[#E9E1FC]/40"
          aria-hidden
        />
      ) : null}
      <motion.div
        className="absolute inset-0"
        animate={
          reduce || slides.length > 1 ? { scale: 1 } : { scale: [1, 1.035, 1] }
        }
        transition={
          reduce || slides.length > 1
            ? { duration: 0 }
            : { duration: 14, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <Image
          src={s.src}
          alt={s.alt}
          fill
          className={`object-cover object-center transition-opacity duration-300 ${
            isLoaded ? "opacity-100" : "opacity-0"
          } ${premiumOverlay ? "brightness-[1.03]" : ""}`}
          sizes="100vw"
          priority={idx < 2}
          loading="eager"
          fetchPriority={idx < 2 ? "high" : "auto"}
          unoptimized={s.src.startsWith("http") || isLocalHeroAsset(s.src)}
          onLoad={() => markLoaded(s.src)}
          onError={() => markFailed(s.src)}
        />
      </motion.div>
      {variant === "full" && premiumOverlay && active ? (
        <>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/55 to-transparent sm:via-white/40" />
        </>
      ) : null}
    </motion.div>
  );
  };

  return (
    <div className={wrapClass}>
      <div className={`relative w-full bg-white ${aspectBoxClass}`}>
        {stackSlides ? (
          slides.map((s, idx) => imageLayer(s, idx, idx === i))
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${slide.src}-${i}`}
              initial={{ opacity: 0, scale: reduce ? 1 : 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 1.04 }}
              transition={{
                duration: reduce ? 0.22 : HERO_CROSSFADE_SEC,
                ease: [0.33, 0, 0.2, 1],
              }}
              className="absolute inset-0 will-change-[opacity,transform]"
            >
              <motion.div
                className="absolute inset-0"
                animate={
                  reduce || slides.length > 1 ? { scale: 1 } : { scale: [1, 1.035, 1] }
                }
                transition={
                  reduce || slides.length > 1
                    ? { duration: 0 }
                    : { duration: 14, repeat: Infinity, ease: "easeInOut" }
                }
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  className={`object-cover object-center ${premiumOverlay ? "brightness-[1.03]" : ""}`}
                  sizes="100vw"
                  priority
                  loading="eager"
                  fetchPriority="high"
                  unoptimized={slide.src.startsWith("http") || isLocalHeroAsset(slide.src)}
                  onLoad={() => markLoaded(slide.src)}
                  onError={() => markFailed(slide.src)}
                />
              </motion.div>
              {variant === "full" && premiumOverlay ? (
                <>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/55 to-transparent sm:via-white/40" />
                </>
              ) : null}
            </motion.div>
          </AnimatePresence>
        )}

        {slide.caption && !premiumOverlay ? (
          <p className="absolute bottom-10 left-6 right-6 z-10 text-lg font-medium text-white drop-shadow md:bottom-12 md:text-2xl">
            {slide.caption}
          </p>
        ) : null}

        {variant === "full" && premiumOverlay ? (
          <div className="absolute inset-x-0 bottom-0 top-0 z-20 mx-auto flex max-w-7xl items-center px-4 sm:px-6 lg:px-8">
            <motion.div
              className="max-w-xl pb-12 pt-28 sm:pb-16 sm:pt-32 lg:pb-24"
              initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.p
                className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#111111]"
                animate={reduce ? undefined : { opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
              >
                Vi.Luxora · Nail couture
              </motion.p>
              <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.05] tracking-tight text-[#111111] sm:text-5xl lg:text-[3.35rem]">
                Salon-perfect press-ons{" "}
                <span className="vx-text-gradient">— delivered home</span>
              </h1>
              <p className="mt-5 max-w-md font-[family-name:var(--font-ui)] text-base leading-relaxed text-[#666666]">
                Lightweight, reusable artistry with a luminous finish. Curated drops for the modern
                muse.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <MagneticButton strength={0.32}>
                  <Link
                    href="/shop"
                    className="inline-flex items-center justify-center rounded-[14px] bg-gradient-to-r from-[#FF3E6C] via-[#FF3E6C] to-[#FF3E6C] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_12px_36px_rgba(255,79,160,0.35)] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:brightness-[1.05] hover:shadow-[0_16px_44px_rgba(255,46,138,0.35)] active:scale-[0.98]"
                  >
                    Shop the collection
                  </Link>
                </MagneticButton>
                <MagneticButton strength={0.28}>
                  <Link
                    href="/collections"
                    className="inline-flex items-center justify-center rounded-[14px] border border-[#F0F0F0] bg-white px-8 py-3.5 text-sm font-semibold text-[#111111] shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition duration-300 hover:border-[#FFD6E8] hover:bg-[#FFF3F8] hover:text-[#FF3E6C]"
                  >
                    Explore stories
                  </Link>
                </MagneticButton>
              </div>
              <motion.div
                className="mt-14 hidden gap-16 text-left sm:flex"
                initial={reduce ? undefined : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.5 }}
              >
                {[["Premium finish", "Hand-finished art"], ["Reusable glam", "Light as air"]].map(
                  ([title, sub]) => (
                    <div key={title}>
                      <p className="font-[family-name:var(--font-display)] text-sm font-semibold text-[#111111]">
                        {title}
                      </p>
                      <p className="mt-1 text-xs text-[#666666]">{sub}</p>
                    </div>
                  )
                )}
              </motion.div>
            </motion.div>
          </div>
        ) : (
          <a href="/shop" className="absolute inset-0 z-10 md:hidden" aria-label="Shop all" />
        )}

        {variant === "full" && !premiumOverlay ? (
          <a href="/shop" className="absolute inset-0 z-10" aria-label="Shop all" />
        ) : null}

        {slides.length > 1 ? (
          <>
            <button
              type="button"
              className={`${arrowBtnClass} left-3 md:left-6`}
              aria-label="Previous slide"
              onClick={() => go(-1)}
            >
              <Chevron dir="l" />
            </button>
            <button
              type="button"
              className={`${arrowBtnClass} right-3 md:right-6`}
              aria-label="Next slide"
              onClick={() => go(1)}
            >
              <Chevron dir="r" />
            </button>
          </>
        ) : null}
      </div>
      {slides.length > 1 ? (
        <div className="absolute bottom-5 left-0 right-0 z-30 flex justify-center gap-2 sm:bottom-7">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => {
                setI(idx);
                setTimerEpoch((e) => e + 1);
              }}
              className={`h-2 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                idx === i
                  ? "w-10 bg-gradient-to-r from-[#FF3E6C] to-[#FF3E6C] shadow-[0_4px_12px_rgba(255,79,160,0.45)]"
                  : "w-2 bg-white/75 ring-1 ring-[#F0F0F0]"
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
