"use client";

import { useEffect, useRef } from "react";

type Props = {
  children: React.ReactNode;
  /** Reveal items that match this selector, relative to the wrapper element. */
  selector?: string;
};

const DEFAULT_SELECTOR =
  // Reveal "content blocks" first, then stagger-reveal their immediate children for the "one by one" feel.
  ":scope > section, :scope > article, :scope > header, :scope > main, :scope > aside, :scope > div";

export function AutoScrollReveal({ children, selector = DEFAULT_SELECTOR }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq?.matches) return;

    // If IO is unavailable, never keep content hidden.
    const hasIO = typeof window !== "undefined" && "IntersectionObserver" in window;

    // Important: avoid mutating hydrated markup immediately (prevents hydration mismatch).
    const t = window.setTimeout(() => {
      const candidates = Array.from(root.querySelectorAll(selector)) as HTMLElement[];
      if (candidates.length === 0) return;

      // Only add/remove classes on the block itself. Stagger is handled via CSS nth-child rules.
      for (const block of candidates) block.classList.add("vx-reveal");

      if (!hasIO) {
        for (const block of candidates) block.classList.add("vx-reveal-in");
        return;
      }

      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            (e.target as HTMLElement).classList.add("vx-reveal-in");
            io.unobserve(e.target);
          }
        },
        { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
      );

      for (const el of candidates) io.observe(el);

      // Safety fallback: if IO doesn't fire quickly (rare browser/extension quirks),
      // reveal anything already in the viewport so pages never appear blank.
      const safety = window.setTimeout(() => {
        for (const el of candidates) {
          if (el.classList.contains("vx-reveal-in")) continue;
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight * 0.9) el.classList.add("vx-reveal-in");
        }
      }, 600);

      // Cleanup
      window.addEventListener(
        "pagehide",
        () => window.clearTimeout(safety),
        { once: true }
      );
    }, 0);

    return () => window.clearTimeout(t);
  }, [selector]);

  return (
    <div ref={rootRef} className="vx-reveal-scope">
      {children}
    </div>
  );
}

