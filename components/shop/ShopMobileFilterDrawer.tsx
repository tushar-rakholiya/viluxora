"use client";

import { useEffect } from "react";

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
      className="inline-flex items-center gap-2 text-sm font-semibold text-[#3f3558] transition hover:text-[#FF3E6C] lg:hidden"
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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
      <button
        type="button"
        className="absolute inset-0 bg-[#3f3558]/30 backdrop-blur-[6px]"
        aria-label="Close filters"
        onClick={onClose}
      />
      <div className="absolute inset-x-0 bottom-0 flex max-h-[min(88dvh,100%)] flex-col overflow-hidden rounded-t-[1.75rem] bg-white shadow-[0_-12px_48px_rgba(63,53,88,0.18)]">
        <div className="flex shrink-0 items-center justify-between border-b border-black/8 px-5 py-4">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-[0.12em] text-[#3f3558]">
            FILTERS
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3f3558] text-white shadow-md transition hover:bg-[#FF3E6C]"
            aria-label="Close filters"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-4 pt-2 [-webkit-overflow-scrolling:touch]">
          <div className="pb-32">{children}</div>
        </div>
        <div className="shrink-0 border-t border-black/8 bg-[#FFF3F8]/95 px-4 py-3 backdrop-blur-sm">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-[#FF3E6C] py-3 text-sm font-semibold text-white shadow-md shadow-[#FF3E6C]/25"
          >
            Show results
          </button>
        </div>
      </div>
    </div>
  );
}
