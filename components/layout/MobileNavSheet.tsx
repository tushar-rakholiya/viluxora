"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LUX_EASE_OUT } from "@/lib/motion-presets";

const nav = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All" },
  { href: "/collections", label: "Collections" },
  { href: "/track-order", label: "Track Order" },
  { href: "/about", label: "About us" },
];

function linkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileNavSheet({
  open,
  onClose,
  pathname,
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
}) {
  const reduce = useReducedMotion();
  const t = reduce ? 0.01 : 0.38;
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close menu"
            className="fixed inset-0 z-[100] bg-black/25 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: t, ease: LUX_EASE_OUT }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed inset-x-0 bottom-0 z-[110] max-h-[min(85dvh,calc(100dvh-env(safe-area-inset-bottom)-12px))] overflow-y-auto overscroll-contain rounded-t-[28px] border border-[#F0F0F0] bg-white/95 px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-6 shadow-[0_-20px_60px_rgba(0,0,0,0.12)] backdrop-blur-xl lg:hidden"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: t, ease: LUX_EASE_OUT }}
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
          >
            <div className="mx-auto mb-6 h-1 w-10 shrink-0 rounded-full bg-[#111111]/15" />
            <nav aria-label="Main" className="flex flex-col gap-1 pb-1">
              {nav.map((l) => {
                const active = linkActive(pathname, l.href);
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={onClose}
                    className={`rounded-2xl px-4 py-3.5 font-[family-name:var(--font-roboto)] text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors duration-200 ${
                      active ? "bg-[#FFF3F8] text-[#FF3E6C]" : "text-[#111111] hover:bg-[#fafafa]"
                    }`}
                  >
                    {l.label}
                  </Link>
                );
              })}
            </nav>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
