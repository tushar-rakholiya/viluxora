"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { HomeTestimonialDTO } from "@/lib/data/home-testimonials";

const AUTO_ADVANCE_MS = 6000;

export function ReviewsCarousel({ items }: { items: HomeTestimonialDTO[] }) {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  /** Bump when user uses arrows so the auto-advance timer restarts (full interval before next slide). */
  const [timerEpoch, setTimerEpoch] = useState(0);
  const hoverPausedRef = useRef(false);
  const n = items.length;
  const safeN = n > 0 ? n : 1;
  const t = items[idx % safeN];

  const prev = useCallback(() => {
    if (n < 2) return;
    setIdx((i) => (i - 1 + n) % n);
    setTimerEpoch((e) => e + 1);
  }, [n]);

  const next = useCallback(() => {
    if (n < 2) return;
    setIdx((i) => (i + 1) % n);
    setTimerEpoch((e) => e + 1);
  }, [n]);

  useEffect(() => {
    if (n < 2) return;
    const id = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      if (hoverPausedRef.current) return;
      setIdx((i) => (i + 1) % n);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [n, timerEpoch]);

  if (!t) return null;

  const starPink = "#FF2D88";

  return (
    <section id="reviews" className="scroll-mt-24 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="vx-roboto-semibold text-center text-3xl text-[#1a1a1a]">
          CUSTOMER REVIEW
        </h2>

        <div
          className="relative mt-12 px-2 py-10 sm:px-6 md:px-12"
          onMouseEnter={() => {
            hoverPausedRef.current = true;
          }}
          onMouseLeave={() => {
            hoverPausedRef.current = false;
          }}
        >
          {n > 1 ? (
            <>
              <button
                type="button"
                onClick={prev}
                className="absolute left-1 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/80 text-xl text-black/45 shadow-sm backdrop-blur-sm transition hover:bg-white hover:border-black/20 hover:text-black/70 md:left-3"
                aria-label="Previous testimonial"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={next}
                className="absolute right-1 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/80 text-xl text-black/45 shadow-sm backdrop-blur-sm transition hover:bg-white hover:border-black/20 hover:text-black/70 md:right-3"
                aria-label="Next testimonial"
              >
                ›
              </button>
            </>
          ) : null}

          <div className="mx-auto max-w-5xl md:pl-6 md:pr-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={t.id}
                className="grid items-center gap-10 md:grid-cols-2 md:gap-14"
                initial={{ opacity: 0, x: reduce ? 0 : 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduce ? 0 : -40 }}
                transition={{ duration: reduce ? 0.12 : 0.42, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="order-2 text-left md:order-1">
                  <div className="flex justify-start gap-0.5" aria-hidden>
                    {Array.from({ length: t.stars }).map((_, s) => (
                      <span key={s} className="text-lg" style={{ color: starPink }}>
                        ★
                      </span>
                    ))}
                  </div>
                  <p className="mt-6 font-[family-name:var(--font-display)] text-2xl font-medium leading-snug text-black sm:text-3xl">
                    {t.quote}
                  </p>
                  <p className="mt-6 text-sm font-medium text-black/75">{t.author}</p>
                </div>

                {t.image ? (
                  <motion.div
                    className="order-1 md:order-2"
                    initial={{ opacity: reduce ? 1 : 0.85, scale: reduce ? 1 : 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      delay: reduce ? 0 : 0.06,
                      duration: reduce ? 0.12 : 0.4,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <div className="relative ml-auto aspect-[4/3] w-full max-w-[420px] overflow-hidden rounded-none bg-white/60 shadow-[0_18px_40px_rgba(0,0,0,0.10)] ring-1 ring-black/5">
                      <Image
                        src={t.image}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 420px"
                        unoptimized
                      />
                    </div>
                  </motion.div>
                ) : null}
              </motion.div>
            </AnimatePresence>

          </div>
        </div>
      </div>
    </section>
  );
}
