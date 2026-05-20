"use client";

import { useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ProductCard, type ProductCardProduct } from "@/components/shop/ProductCard";
import { ProductCardRevealProvider } from "@/components/shop/product-card-reveal-context";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { LUX_EASE_OUT } from "@/lib/motion-presets";

function ArrowIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BestSellerScroller({ products }: { products: ProductCardProduct[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const list = useMemo(
    () =>
      (products ?? []).map((p) => ({
        ...p,
        _id: String(p._id),
      })),
    [products]
  );

  const scrollByCards = useCallback((dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const narrow = typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches;
    let delta: number;
    if (narrow) {
      // One product per “page” on mobile — slide width matches scroller client width
      delta = el.clientWidth;
    } else {
      const card = el.querySelector<HTMLElement>("[data-bestseller-card]");
      const cardW = card?.offsetWidth ?? 300;
      const gapPx = parseFloat(getComputedStyle(el).columnGap || "0") || 24;
      delta = cardW + gapPx;
    }
    el.scrollBy({ left: dir * delta, behavior: "smooth" });
  }, []);

  return (
    <section className="bg-white py-16 sm:py-20" data-skip-auto-reveal>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal as="div" className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <div className="max-w-2xl">
            <p className="vx-roboto-semibold text-[11px] uppercase tracking-[0.28em] text-[#FF3E6C]">
              Curated picks
            </p>
            <h2 className="vx-roboto-semibold mt-3 text-3xl tracking-tight text-[#111111] sm:text-4xl">
              Best sellers
            </h2>
            {list.length === 0 ? (
              <p className="vx-roboto-semibold mt-3 text-[#666666]">
                Browse the full shop — curated highlights will appear here when your team selects them.
              </p>
            ) : null}
          </div>

          <motion.div
            className="flex w-full items-center justify-end gap-3 sm:w-auto"
            initial={reduce ? false : { opacity: 0, x: 12 }}
            whileInView={reduce ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, ease: LUX_EASE_OUT, delay: 0.08 }}
          >
            {list.length > 0 ? (
              <>
                <button
                  type="button"
                  onClick={() => scrollByCards(-1)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F0F0F0] bg-white text-[#111111] shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition hover:border-[#FFD6E8] hover:bg-[#FFF3F8] hover:text-[#FF3E6C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/25 active:scale-95"
                  aria-label="Scroll left"
                  title="Scroll left"
                >
                  <ArrowIcon dir="left" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByCards(1)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F0F0F0] bg-white text-[#111111] shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition hover:border-[#FFD6E8] hover:bg-[#FFF3F8] hover:text-[#FF3E6C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/25 active:scale-95"
                  aria-label="Scroll right"
                  title="Scroll right"
                >
                  <ArrowIcon dir="right" />
                </button>
              </>
            ) : null}
            <Link
              href="/shop"
              className="inline-flex h-11 items-center justify-center rounded-[14px] bg-[#FF3E6C] px-7 text-[12px] font-semibold uppercase tracking-wider text-white shadow-[0_10px_28px_rgba(255,62,108,0.28)] transition hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/35 active:scale-[0.98]"
            >
              Shop all
            </Link>
          </motion.div>
        </ScrollReveal>

        <motion.div
          className="mt-12"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: LUX_EASE_OUT, delay: 0.12 }}
        >
          <ProductCardRevealProvider>
          <div className="rounded-[24px] bg-white p-0 sm:p-0">
            {/*
              Plain flex strip (no ScrollRevealList): motion wrappers used min-w-0 + flex-shrink,
              which collapsed cards on top of each other on small screens.
            */}
            <div
              ref={scrollerRef}
              className="flex snap-x snap-mandatory gap-0 overflow-x-auto overscroll-x-contain scroll-smooth scroll-pl-4 scroll-pr-4 pb-3 [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-6 sm:scroll-pl-0 sm:scroll-pr-0 [&::-webkit-scrollbar]:hidden"
            >
              {list.length === 0 ? (
                <div className="w-full min-w-full max-w-xl shrink-0 snap-center rounded-2xl border border-[#F0F0F0] bg-[#fafafa] px-6 py-10 text-center sm:min-w-0 sm:px-10">
                  <p className="vx-roboto-semibold text-sm leading-relaxed text-[#666666]">
                    Best sellers are being curated. Explore every design in the shop.
                  </p>
                </div>
              ) : (
                list.map((p, i) => (
                  <motion.div
                    key={p._id}
                    data-bestseller-card
                    className="relative isolate min-w-full shrink-0 snap-center snap-always px-3 sm:min-w-0 sm:w-[300px] sm:max-w-none sm:snap-start sm:snap-normal sm:px-0"
                    initial={reduce ? false : { opacity: 0, y: 16 }}
                    whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.42, ease: LUX_EASE_OUT, delay: reduce ? 0 : i * 0.06 }}
                  >
                    <div className="mx-auto w-full max-w-[400px] sm:max-w-none">
                      <ProductCard product={p} disableHoverMotion />
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
          </ProductCardRevealProvider>
        </motion.div>
      </div>
    </section>
  );
}

