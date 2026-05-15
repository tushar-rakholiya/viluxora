"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 6h16v12H4V6Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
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

export function FooterNewsletter() {
  const reduce = useReducedMotion();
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
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        emailSent?: boolean;
        emailWarning?: string;
        alreadySubscribed?: boolean;
      };
      if (!res.ok) {
        setStatus("err");
        setMsg(data.error ?? "Please try again shortly.");
        window.setTimeout(() => {
          setStatus("idle");
          setMsg(null);
        }, 8000);
        return;
      }
      setStatus("ok");
      if (data.alreadySubscribed) {
        setMsg("You're already on the list. Thank you.");
      } else if (data.emailSent) {
        setMsg("You're in. Thank you — check your inbox for our collection.");
      } else if (data.emailWarning) {
        setMsg("You're subscribed. Welcome email could not be sent — check spam or try again later.");
      } else {
        setMsg("You're in. Thank you.");
      }
      setEmail("");
      window.setTimeout(() => {
        setStatus("idle");
        setMsg(null);
      }, 3200);
    } catch {
      setStatus("err");
      setMsg("Network error. Check your connection and try again.");
      window.setTimeout(() => {
        setStatus("idle");
        setMsg(null);
      }, 8000);
    }
  }

  return (
    <div className="w-full max-w-md">
      <p className="font-[family-name:var(--font-ui)] text-[15px] font-medium leading-relaxed tracking-[0.02em] text-[#111111]/80">
        Stay in the loop - get updates
        <br />
        on new drops and launches
      </p>

      <form onSubmit={onSubmit} className="mt-6">
        <div className="flex items-center gap-3 border-b border-[#111111]/40 pb-3">
          <MailIcon className="shrink-0 text-[#111111]/70" />
          <input
            type="email"
            name="email"
            placeholder="Enter Your Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="min-w-0 flex-1 bg-transparent font-[family-name:var(--font-ui)] text-[15px] text-[#111111] placeholder:text-[#111111]/55 focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            aria-label="Submit email"
            className="shrink-0 text-[#111111]/80 transition hover:text-[#111111] disabled:opacity-50"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M5 12h13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="m13 6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <AnimatePresence mode="wait">
          {msg ? (
            <motion.p
              key={status}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.35, ease: [0, 0, 0.2, 1] }}
              className={`mt-3 text-xs font-medium leading-snug ${
                status === "ok" ? "text-emerald-700" : "text-red-700"
              }`}
              role="status"
            >
              {msg}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </form>
    </div>
  );
}
