"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { HomeTestimonialDTO } from "@/lib/data/home-testimonials";

const AUTO_ADVANCE_MS = 6000;
const starGold = "#F5B301";

function ReviewAvatar({ name }: { name: string }) {
  const initial = name.trim().charAt(0).toUpperCase() || "V";
  return (
    <div
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FFE3EC] to-[#FFD6E8] text-sm font-semibold text-[#A82F60] ring-2 ring-white"
      aria-hidden
    >
      {initial}
    </div>
  );
}

export function ReviewsCarousel({ items }: { items: HomeTestimonialDTO[] }) {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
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

  return (
    <section id="reviews" className="scroll-mt-24 bg-white py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center">
          <h2 className="vx-roboto-semibold inline-block border border-black px-6 py-2 text-center text-xl tracking-[0.12em] text-[#1a1a1a] sm:text-2xl">
            CUSTOMER REVIEW
          </h2>
        </div>

        <div
          className="relative mt-12 px-2 py-6 sm:px-6 md:px-10"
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
                className="absolute left-1 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/80 text-xl text-black/45 shadow-sm backdrop-blur-sm transition hover:border-black/20 hover:bg-white hover:text-black/70 md:left-0"
                aria-label="Previous testimonial"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={next}
                className="absolute right-1 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/80 text-xl text-black/45 shadow-sm backdrop-blur-sm transition hover:border-black/20 hover:bg-white hover:text-black/70 md:right-0"
                aria-label="Next testimonial"
              >
                ›
              </button>
            </>
          ) : null}

          <div className="mx-auto max-w-5xl md:px-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={t.id}
                className="grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-14"
                initial={{ opacity: 0, x: reduce ? 0 : 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduce ? 0 : -32 }}
                transition={{ duration: reduce ? 0.12 : 0.42, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="order-2 text-left md:order-1">
                  <div className="flex items-center gap-3">
                    <ReviewAvatar name={t.author} />
                    <div>
                      <p className="text-base font-semibold text-[#111111]">{t.author}</p>
                      {t.date ? (
                        <p className="text-sm text-[#888888]">{t.date}</p>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-4 flex justify-start gap-0.5" aria-hidden>
                    {Array.from({ length: t.stars }).map((_, s) => (
                      <span key={s} className="text-lg" style={{ color: starGold }}>
                        ★
                      </span>
                    ))}
                  </div>

                  <p className="mt-5 font-[family-name:var(--font-ui)] text-lg font-medium leading-relaxed text-[#111111] sm:text-xl">
                    {t.quote}
                  </p>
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
                    <div className="relative mx-auto aspect-square w-full max-w-[320px] overflow-hidden rounded-[16px] bg-white shadow-[0_18px_40px_rgba(0,0,0,0.10)] ring-1 ring-black/5 sm:max-w-[360px]">
                      <Image
                        src={t.image}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 360px"
                        unoptimized={t.image.startsWith("http")}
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
