"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { isProductImageUnoptimized, normalizeProductImages } from "@/lib/product-images";

type Props = {
  images: string[];
  name: string;
  className?: string;
};

function IconZoom({ className }: { className?: string }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M11 8v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 11h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconX({ className }: { className?: string }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const ease = [0.22, 1, 0.36, 1] as const;

const scrollbarNone =
  "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

export function ProductGallery({ images, name, className = "" }: Props) {
  const list = useMemo(() => normalizeProductImages(images), [images]);
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [slideDir, setSlideDir] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const [loadedSrcs, setLoadedSrcs] = useState<Record<string, true>>({});

  const safeIdx = list.length ? idx % list.length : 0;
  const activeSrc = list[safeIdx] ?? "";
  const activeUnoptimized = isProductImageUnoptimized(activeSrc);

  const markLoaded = useCallback((src: string) => {
    setLoadedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }, []);

  useEffect(() => {
    for (const src of list) {
      const img = new window.Image();
      img.onload = () => markLoaded(src);
      img.src = src;
    }
  }, [list, markLoaded]);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    setIdx((i) => (list.length ? i % list.length : 0));
  }, [list.length]);

  const next = useCallback(() => {
    if (list.length < 2) return;
    setSlideDir(1);
    setIdx((i) => (i + 1) % list.length);
  }, [list.length]);

  const prev = useCallback(() => {
    if (list.length < 2) return;
    setSlideDir(-1);
    setIdx((i) => (i - 1 + list.length) % list.length);
  }, [list.length]);

  function goToThumb(i: number) {
    if (list.length < 2 || i === safeIdx) return;
    setSlideDir(i > safeIdx ? 1 : -1);
    setIdx(i);
  }

  /** Keep opacity at 1 so images never stay invisible if the slide animation is interrupted. */
  const imgVariants = {
    enter: (d: number) => ({
      opacity: 1,
      x: reduce ? 0 : d * 18,
    }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({
      opacity: 1,
      x: reduce ? 0 : d * -18,
    }),
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, next, prev]);

  if (list.length === 0) {
    return (
      <div
        className={`relative flex aspect-square items-center justify-center rounded-3xl bg-[#f5f2f4] text-[#2B2B2B]/40 ${className}`}
      >
        No image
      </div>
    );
  }

  function thumbButtonClasses(i: number) {
    const active = i === safeIdx;
    return [
      "relative aspect-square h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 bg-white p-1 transition md:h-auto md:w-full",
      active
        ? "border-[#FF3E6C] ring-2 ring-[#FF3E6C]/40 shadow-[0_4px_16px_rgba(236,72,153,0.2)]"
        : "border-black/10 hover:border-[#FF3E6C]/55",
      "md:p-1.5",
    ].join(" ");
  }

  const thumbInner = (
    <>
      {list.map((src, i) => {
        const r = isProductImageUnoptimized(src);
        return (
          <button
            key={`thumb-${src}-${i}`}
            type="button"
            onClick={() => goToThumb(i)}
            className={thumbButtonClasses(i)}
            aria-label={`Show image ${i + 1}`}
            aria-current={i === safeIdx ? "true" : undefined}
          >
            <span className="relative block aspect-square w-full overflow-hidden rounded-xl bg-[#fdf6f7]">
              <Image
                src={src}
                alt=""
                fill
                className="object-cover"
                sizes="80px"
                unoptimized={r}
                onLoad={() => markLoaded(src)}
              />
            </span>
          </button>
        );
      })}
    </>
  );

  return (
    <div className={className}>
      {list.length > 1 ? (
        <div
          className={`mb-3 flex gap-2 overflow-x-auto pb-1 md:hidden ${scrollbarNone}`}
          aria-label="Gallery thumbnails"
        >
          {thumbInner}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-[minmax(0,76px)_1fr] md:items-start">
        {list.length > 1 ? (
          <div
            className={`hidden max-h-[min(72vh,560px)] flex-col gap-2.5 overflow-y-auto md:flex ${scrollbarNone}`}
            aria-label="Gallery thumbnails"
          >
            {thumbInner}
          </div>
        ) : null}

        <div className="relative aspect-square overflow-hidden rounded-3xl bg-[#f5f2f4] md:aspect-square">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setLightboxOpen(true);
            }}
            className="absolute right-4 top-4 z-[30] inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-black/80 bg-white text-black shadow-md transition hover:bg-[#fafafa]"
            aria-label="Open full screen gallery"
            title="Zoom"
          >
            <IconZoom />
          </button>

          <AnimatePresence mode="wait" initial={false} custom={slideDir}>
            <motion.div
              key={`${safeIdx}-${activeSrc}`}
              custom={slideDir}
              variants={imgVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reduce ? 0.12 : 0.28, ease }}
              className="absolute inset-0"
            >
              {!loadedSrcs[activeSrc] ? (
                <div
                  className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#fdf6f7] to-[#f5f2f4]"
                  aria-hidden
                />
              ) : null}
              <Image
                src={activeSrc}
                alt={name}
                fill
                className={`object-cover transition-opacity duration-300 ${
                  loadedSrcs[activeSrc] ? "opacity-100" : "opacity-0"
                }`}
                priority={safeIdx === 0}
                loading={safeIdx === 0 ? undefined : "eager"}
                fetchPriority={safeIdx === 0 ? "high" : "auto"}
                unoptimized={activeUnoptimized}
                sizes="(max-width: 1024px) 100vw, 50vw"
                onLoad={() => markLoaded(activeSrc)}
              />
            </motion.div>
          </AnimatePresence>

          {list.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  prev();
                }}
                className="absolute left-3 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF3E6C] text-xl font-light text-white shadow-lg transition hover:brightness-110"
                aria-label="Previous image"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  next();
                }}
                className="absolute right-3 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF3E6C] text-xl font-light text-white shadow-lg transition hover:brightness-110"
                aria-label="Next image"
              >
                ›
              </button>
            </>
          ) : null}
        </div>
      </div>

      {portalReady
        ? createPortal(
            <AnimatePresence mode="sync">
              {lightboxOpen ? (
                <>
                  <motion.div
                    key="lb-bg"
                    className="fixed inset-0 z-[9998] bg-black/45 backdrop-blur-md"
                    role="presentation"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0.12 : 0.26, ease }}
                    onMouseDown={() => setLightboxOpen(false)}
                  />
                  <motion.div
                    key="lb-shell"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Full screen gallery"
                    className="pointer-events-none fixed inset-0 z-[9999] flex min-h-0 flex-col outline-none"
                    style={{ height: "100dvh" }}
                    initial={{ opacity: 0, scale: reduce ? 1 : 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: reduce ? 1 : 0.99 }}
                    transition={{ duration: reduce ? 0.12 : 0.28, ease }}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxOpen(false);
                      }}
                      className="pointer-events-auto fixed top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-[10001] inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-black/80 bg-white text-black shadow-lg transition hover:bg-[#fafafa]"
                      aria-label="Close"
                      title="Close"
                    >
                      <IconX />
                    </button>

                    <div
                      className={`pointer-events-auto flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-16 sm:flex-row sm:px-6 sm:pt-[max(4.75rem,env(safe-area-inset-top))] lg:gap-6 lg:px-10`}
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      {list.length > 1 ? (
                        <div
                          className={`mx-auto flex max-h-[16vh] w-full flex-row gap-2 overflow-x-auto overflow-y-hidden py-1 sm:mx-0 sm:max-h-none sm:w-24 sm:flex-col sm:overflow-y-auto sm:overflow-x-hidden sm:pr-0 ${scrollbarNone}`}
                        >
                          {list.map((src, i) => (
                            <button
                              key={`lb-${src}-${i}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                goToThumb(i);
                              }}
                              className={`relative aspect-square h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-2 bg-white transition sm:h-auto sm:w-full ${
                                i === safeIdx
                                  ? "border-[#FF3E6C]"
                                  : "border-black/15 opacity-90 hover:border-[#FF3E6C]/45 hover:opacity-100"
                              }`}
                              aria-label={`Photo ${i + 1}`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={src} alt="" className="size-full object-cover" />
                            </button>
                          ))}
                        </div>
                      ) : null}

                      <div className="relative flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden">
                        <div className="relative z-[1] h-[min(78dvh,78vw)] w-full max-w-5xl overflow-hidden sm:h-[min(82dvh,900px)]">
                          <AnimatePresence mode="wait" initial={false} custom={slideDir}>
                            <motion.div
                              key={`lb-main-${safeIdx}-${activeSrc}`}
                              custom={slideDir}
                              variants={imgVariants}
                              initial="enter"
                              animate="center"
                              exit="exit"
                              transition={{ duration: reduce ? 0.12 : 0.32, ease }}
                              className="absolute inset-0"
                            >
                              {!loadedSrcs[activeSrc] ? (
                                <div
                                  className="absolute inset-0 animate-pulse bg-[#f5f2f4]/80"
                                  aria-hidden
                                />
                              ) : null}
                              <Image
                                src={activeSrc}
                                alt={name}
                                fill
                                className={`object-contain transition-opacity duration-300 ${
                                  loadedSrcs[activeSrc] ? "opacity-100" : "opacity-0"
                                }`}
                                unoptimized={activeUnoptimized}
                                priority
                                sizes="100vw"
                                onLoad={() => markLoaded(activeSrc)}
                              />
                            </motion.div>
                          </AnimatePresence>
                        </div>

                        {list.length > 1 ? (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                prev();
                              }}
                              className="absolute left-1 top-1/2 z-[10002] flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF3E6C] text-2xl font-light text-white shadow-lg transition hover:brightness-110 sm:left-4"
                              aria-label="Previous photo"
                            >
                              ‹
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                next();
                              }}
                              className="absolute right-1 top-1/2 z-[10002] flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF3E6C] text-2xl font-light text-white shadow-lg transition hover:brightness-110 sm:right-4"
                              aria-label="Next photo"
                            >
                              ›
                            </button>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </motion.div>
                </>
              ) : null}
            </AnimatePresence>,
            document.body
          )
        : null}
    </div>
  );
}
