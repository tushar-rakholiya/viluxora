"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { HeroSlideImage } from "@/components/home/HeroSlideImage";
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
  "absolute top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[#F0F0F0] bg-white/95 text-[#111111] shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#FFD6E8] hover:bg-[#FFF3F8] hover:text-[#FF3E6C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/30";

const AUTO_ADVANCE_MS = 12_000;
const CROSSFADE_MS = 850;

export function HomeCarousel({
  slides,
  variant = "boxed",
  premiumOverlay = false,
}: {
  slides: Slide[];
  variant?: "boxed" | "full";
  premiumOverlay?: boolean;
}) {
  const [i, setI] = useState(0);
  const [prevI, setPrevI] = useState<number | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const [ready, setReady] = useState<Record<string, true>>({});
  const [desktopAnim, setDesktopAnim] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const transitioningRef = useRef(false);

  const markReady = useCallback((src: string) => {
    setReady((r) => (r[src] ? r : { ...r, [src]: true }));
  }, []);

  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 768px)");
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setDesktopAnim(mqDesktop.matches);
      setReduceMotion(mqReduce.matches);
    };
    sync();
    mqDesktop.addEventListener("change", sync);
    mqReduce.addEventListener("change", sync);
    return () => {
      mqDesktop.removeEventListener("change", sync);
      mqReduce.removeEventListener("change", sync);
    };
  }, []);

  /** Load slide 1 first; prefetch slide 2 after first paint (no dual full decode on mount). */
  useEffect(() => {
    if (slides.length === 0) return;
    let cancelled = false;

    const preload = (src: string, priority: "high" | "low") => {
      const img = new window.Image();
      if (priority === "high") img.fetchPriority = "high";
      img.onload = () => {
        if (!cancelled) markReady(src);
      };
      img.src = src;
      if (img.complete) markReady(src);
    };

    preload(slides[0]!.src, "high");

    const preloadRest = () => {
      for (let n = 1; n < slides.length; n++) {
        preload(slides[n]!.src, "low");
      }
    };

    if (typeof requestIdleCallback !== "undefined") {
      const id = requestIdleCallback(preloadRest, { timeout: 1200 });
      return () => {
        cancelled = true;
        cancelIdleCallback(id);
      };
    }

    const t = window.setTimeout(preloadRest, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [slides, markReady]);

  const iRef = useRef(i);
  useEffect(() => {
    iRef.current = i;
  }, [i]);

  const beginTransition = useCallback(
    (from: number, to: number) => {
      if (slides.length < 2 || from === to) return;
      setPrevI(from);
      setI(to);
      setTransitioning(true);
      transitioningRef.current = true;
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
      transitionTimer.current = setTimeout(() => {
        setPrevI(null);
        setTransitioning(false);
        transitioningRef.current = false;
      }, reduceMotion ? 120 : CROSSFADE_MS);
    },
    [slides.length, reduceMotion],
  );

  const goTo = useCallback(
    (next: number) => {
      if (transitioning) return;
      beginTransition(iRef.current, next);
    },
    [transitioning, beginTransition],
  );

  const go = useCallback(
    (delta: number) => {
      const from = iRef.current;
      const next = (from + delta + slides.length * 10) % slides.length;
      goTo(next);
    },
    [goTo, slides.length],
  );

  useEffect(() => {
    if (slides.length < 2) return;

    const tick = () => {
      if (transitioningRef.current) return;
      const from = iRef.current;
      const next = (from + 1) % slides.length;
      beginTransition(from, next);
    };

    const start = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(tick, AUTO_ADVANCE_MS);
    };

    const stop = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = undefined;
    };

    const onVis = () => {
      if (document.hidden) stop();
      else start();
    };

    start();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
    };
  }, [slides.length, beginTransition]);

  if (slides.length === 0) return null;

  const slide = slides[i]!;
  const prevSlide = prevI != null ? slides[prevI] : null;
  const useDesktopFade = desktopAnim && !reduceMotion;

  const wrapClass =
    variant === "full"
      ? "relative w-full overflow-hidden bg-white"
      : "relative mx-auto mt-10 max-w-5xl overflow-hidden rounded-[24px] border border-[#F0F0F0] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.05)]";

  const aspectBoxClass =
    variant === "full"
      ? "aspect-[21/11] min-h-[220px] sm:aspect-[2.5/1] md:aspect-[21/9]"
      : "aspect-[21/9] min-h-[200px] md:aspect-[2.6/1]";

  const renderSlide = (s: Slide, idx: number, layer: "base" | "incoming" | "outgoing") => {
    const isFirst = idx === 0;
    const showPlaceholder = !ready[s.src] && layer !== "outgoing";

    return (
      <div
        key={`${s.src}-${layer}`}
        className={[
          "absolute inset-0 overflow-hidden",
          layer === "base" ? "z-[1]" : layer === "incoming" ? "z-[2]" : "z-[1]",
          layer === "incoming" && useDesktopFade ? "hero-slide-in" : "",
          layer === "outgoing" && useDesktopFade ? "hero-slide-out" : "",
          layer === "incoming" && !useDesktopFade ? "opacity-100" : "",
          layer === "outgoing" && !useDesktopFade ? "opacity-0 transition-opacity duration-300" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-hidden={layer === "outgoing"}
        style={
          layer === "incoming" && !useDesktopFade
            ? { transition: `opacity ${reduceMotion ? 0.12 : 0.45}s ease-out` }
            : undefined
        }
      >
        {showPlaceholder ? (
          <div
            className="absolute inset-0 bg-gradient-to-br from-[#FFF3F8] via-white to-[#E9E1FC]/40"
            aria-hidden
          />
        ) : null}
        <div className="absolute inset-0 size-full">
          <HeroSlideImage
            src={s.src}
            alt={s.alt}
            priority={isFirst && layer === "base"}
            eager={isFirst && layer === "base"}
            className={`object-cover object-center ${premiumOverlay ? "brightness-[1.03]" : ""}`}
          />
        </div>
        {variant === "full" && premiumOverlay && layer !== "outgoing" ? (
          <>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/55 to-transparent sm:via-white/40" />
          </>
        ) : null}
      </div>
    );
  };

  return (
    <div className={wrapClass}>
      <div className={`relative w-full bg-white ${aspectBoxClass}`}>
        {renderSlide(slide, i, transitioning && prevSlide ? "incoming" : "base")}
        {transitioning && prevSlide ? renderSlide(prevSlide, prevI!, "outgoing") : null}

        {slide.caption && !premiumOverlay ? (
          <p className="absolute bottom-10 left-6 right-6 z-10 text-lg font-medium text-white drop-shadow md:bottom-12 md:text-2xl">
            {slide.caption}
          </p>
        ) : null}

        {variant === "full" && premiumOverlay ? (
          <div className="absolute inset-x-0 bottom-0 top-0 z-20 mx-auto flex max-w-7xl items-center px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl pb-12 pt-28 sm:pb-16 sm:pt-32 lg:pb-24">
              <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#111111] opacity-90">
                Vi.Luxora · Nail couture
              </p>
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
            </div>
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
              onClick={() => goTo(idx)}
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
