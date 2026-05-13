"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LUX_EASE_OUT } from "@/lib/motion-presets";
import { SiteBrandLogo } from "@/components/layout/SiteBrandLogo";

const STORAGE_KEY = "vx_preloader_once";

/**
 * Short first-visit shimmer — fades out quickly; skipped on repeat loads in the same tab session.
 */
export function SitePreloader() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (reduce) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {
      /* private mode */
    }
    setShow(true);
    const minMs = 520;
    const maxMs = 1400;
    const t0 = performance.now();
    const done = () => {
      const elapsed = performance.now() - t0;
      const wait = Math.max(0, minMs - elapsed);
      window.setTimeout(() => {
        setShow(false);
        try {
          sessionStorage.setItem(STORAGE_KEY, "1");
        } catch {
          /* ignore */
        }
      }, wait);
    };
    if (document.readyState === "complete") {
      window.setTimeout(done, 80);
    } else {
      window.addEventListener("load", () => window.setTimeout(done, 80), { once: true });
    }
    const cap = window.setTimeout(done, maxMs);
    return () => window.clearTimeout(cap);
  }, [reduce]);

  if (reduce) return null;

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#fdfbfc]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: LUX_EASE_OUT } }}
          transition={{ duration: 0.35 }}
        >
          <div className="relative">
            <motion.div
              className="vx-preloader-shimmer rounded-2xl px-8 py-6"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: LUX_EASE_OUT }}
            >
              <SiteBrandLogo variant="hero" className="!h-10 w-auto opacity-90 sm:!h-12" />
            </motion.div>
          </div>
          <motion.p
            className="mt-8 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#111111]/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.4 }}
          >
            Loading
          </motion.p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
