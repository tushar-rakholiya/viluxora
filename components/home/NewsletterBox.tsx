"use client";

import { useState } from "react";
import { WHATSAPP_HREF, INSTAGRAM_URL, INSTAGRAM_HANDLE } from "@/lib/site";
import { FadeUp } from "@/components/motion/FadeUp";
import { StaggerContainer } from "@/components/motion/Stagger";
import { FadeUpItem } from "@/components/motion/FadeUpItem";

function IconMail({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 6h16v12H4V6Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="m4 7 8 6 8-6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconArrow({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 12h14M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="20" height="20" aria-hidden>
      <path
        fill="currentColor"
        d="M20.52 3.48A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.28-1.65a11.9 11.9 0 0 0 5.76 1.47h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.42-8.44ZM12.04 21.7h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.98 1.04 1.06-3.88-.22-.35a9.43 9.43 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.36 9.36 0 0 1 2.76 6.66c0 5.2-4.23 9.44-9.43 9.44Zm5.48-7.59c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.76.97-.93 1.17-.17.2-.34.22-.64.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.34.45-.51.15-.17.2-.3.3-.5.1-.2.05-.38-.02-.53-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.53.08-.8.38-.28.3-1.05 1.03-1.05 2.51 0 1.48 1.08 2.91 1.23 3.11.15.2 2.13 3.26 5.16 4.58.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.18-1.42-.07-.12-.27-.2-.57-.35Z"
      />
    </svg>
  );
}

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.919 4.92-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

const waBtnClass =
  "inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-md ring-2 ring-white/80 transition hover:scale-105 active:scale-95";

const igBtnClass =
  "inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white shadow-md ring-2 ring-white/80 transition hover:scale-105 active:scale-95";

export function NewsletterBox() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMsg(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setStatus("err");
        setMsg(data.error ?? "Something went wrong.");
        return;
      }
      setStatus("ok");
      setMsg("You’re on the list — thank you!");
      setEmail("");
    } catch {
      setStatus("err");
      setMsg("Network error. Try again.");
    }
  }

  return (
    <FadeUp>
      <StaggerContainer className="rounded-2xl border border-white/80 bg-white/60 p-4 shadow-md shadow-violet-900/8 backdrop-blur-xl sm:p-5">
        <FadeUpItem>
          <p className="font-[family-name:var(--font-display)] text-base font-semibold leading-snug text-[#3f3558] sm:text-[17px]">
            Stay in the loop — get updates on new drops and launches.
          </p>
        </FadeUpItem>

        <FadeUpItem>
          <form onSubmit={onSubmit} className="mt-3">
            <div className="flex items-center gap-2 border-b border-[#3f3558]/18 pb-0.5 focus-within:border-[#FF3E6C]/45">
              <IconMail className="shrink-0 text-[#5b5470]/65" />
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-[#3f3558] placeholder:text-[#5b5470]/45 focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#FF3E6C] transition hover:bg-white/60 disabled:opacity-50"
                aria-label="Subscribe"
              >
                <IconArrow />
              </button>
            </div>
            {msg ? (
              <p
                className={`mt-1.5 text-[11px] ${status === "ok" ? "text-emerald-700" : "text-red-600"}`}
                role="status"
              >
                {msg}
              </p>
            ) : null}
          </form>
        </FadeUpItem>

        <FadeUpItem>
          <div className="mt-4 grid grid-cols-2 gap-x-6 border-t border-[#3f3558]/10 pt-4 sm:gap-x-10">
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5b5470]/75">
          Chat on WhatsApp
        </p>
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5b5470]/75">
          Instagram
        </p>
        <div className="flex justify-center pt-2">
          <a
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className={waBtnClass}
            aria-label="WhatsApp"
          >
            <WhatsAppGlyph />
          </a>
        </div>
        <div className="flex justify-center pt-2">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={igBtnClass}
            aria-label={`Instagram ${INSTAGRAM_HANDLE}`}
            title={INSTAGRAM_HANDLE}
          >
            <InstagramGlyph />
          </a>
        </div>
        <p className="col-start-2 pt-2 text-center text-[11px] font-semibold leading-tight text-[#FF3E6C]">
          {INSTAGRAM_HANDLE}
        </p>
          </div>
        </FadeUpItem>
      </StaggerContainer>
    </FadeUp>
  );
}
