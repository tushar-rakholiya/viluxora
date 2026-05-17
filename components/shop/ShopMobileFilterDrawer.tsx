"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LUX_EASE_OUT } from "@/lib/motion-presets";

function FilterSlidersIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M4 6h16M4 12h10M4 18h6" />
      <circle cx="18" cy="6" r="2" fill="currentColor" stroke="none" />
      <circle cx="14" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="10" cy="18" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ShopFilterTrigger({
  onClick,
  activeCount = 0,
}: {
  onClick: () => void;
  activeCount?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 text-sm font-semibold text-[#3f3558] transition hover:text-[#FF3E6C]"
      aria-label="Open filters"
    >
      <FilterSlidersIcon className="text-[#3f3558]" />
      <span>Filter</span>
      {activeCount > 0 ? (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF3E6C] px-1.5 text-[10px] font-bold text-white">
          {activeCount}
        </span>
      ) : null}
    </button>
  );
}

export function ShopClearFiltersButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-sm font-semibold text-[#FF3E6C] underline-offset-2 transition hover:underline"
      aria-label="Clear all filters"
    >
      Clear filters
    </button>
  );
}

export function ShopMobileFilterDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const reduce = useReducedMotion();

  return (
    <AnimatePresence>
      {open ? (
    <motion.div
      className="fixed inset-0 z-[75] flex h-[100dvh] max-h-[100dvh] flex-col bg-[#FDF8FB] lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Filters"
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={reduce ? undefined : { opacity: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0, y: 16 }}
      transition={{ duration: 0.32, ease: LUX_EASE_OUT }}
    >
      <header className="shrink-0 border-b border-[#FF3E6C]/10 bg-white px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] shadow-sm sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-[0.12em] text-[#3f3558]">
            FILTERS
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3f3558] text-white shadow-md transition hover:bg-[#FF3E6C]"
            aria-label="Close filters"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <p className="mt-2 text-xs text-[#3f3558]/55">Scroll for price · tap a filter to apply</p>
      </header>

      <div className="relative min-h-0 flex-1">
        <div
          className="vx-filter-scroll-rail"
          aria-hidden
        >
          <span />
          <span />
        </div>
        <div className="vx-filter-drawer-scroll h-full min-h-0 overflow-y-scroll overscroll-y-contain px-4 py-3 pr-5 pb-8 [-webkit-overflow-scrolling:touch] touch-pan-y">
          {children}
          <div className="pointer-events-none h-36 shrink-0" aria-hidden />
        </div>
      </div>

      <footer className="shrink-0 border-t border-[#FF3E6C]/10 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(255,62,108,0.08)]">
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-[#FF3E6C] py-3.5 text-sm font-semibold text-white shadow-md shadow-[#FF3E6C]/25 transition hover:brightness-105"
        >
          Show results
        </button>
      </footer>
    </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
