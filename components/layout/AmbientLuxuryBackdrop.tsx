"use client";

/**
 * Soft floating color wells — very low contrast, transform-only animation, pointer-events none.
 * Hidden when `prefers-reduced-motion: reduce`.
 */
export function AmbientLuxuryBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden motion-reduce:hidden"
      aria-hidden
    >
      <div className="vx-ambient-blob vx-ambient-blob--a absolute -left-[18%] top-[8%] h-[min(88vw,640px)] w-[min(88vw,640px)] rounded-full bg-gradient-to-br from-pink-200/40 via-rose-100/25 to-transparent blur-2xl md:blur-3xl" />
      <div className="vx-ambient-blob vx-ambient-blob--b absolute -right-[12%] top-[38%] h-[min(72vw,520px)] w-[min(72vw,520px)] rounded-full bg-gradient-to-bl from-violet-200/35 to-fuchsia-100/15 blur-2xl md:blur-3xl" />
      <div className="vx-ambient-blob vx-ambient-blob--c absolute bottom-[-8%] left-[18%] h-[min(58vw,420px)] w-[min(58vw,420px)] rounded-full bg-gradient-to-tr from-amber-100/30 to-pink-100/18 blur-2xl md:blur-3xl" />
    </div>
  );
}
