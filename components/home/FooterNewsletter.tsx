"use client";



import { useState } from "react";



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

  const [email, setEmail] = useState("");

  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");



  async function onSubmit(e: React.FormEvent) {

    e.preventDefault();

    setStatus("loading");

    try {

      const res = await fetch("/api/newsletter", {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({ email: email.trim() }),

      });

      if (!res.ok) throw new Error("bad");

      setStatus("ok");

      setEmail("");

      window.setTimeout(() => setStatus("idle"), 2200);

    } catch {

      setStatus("err");

      window.setTimeout(() => setStatus("idle"), 2200);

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
          <button type="submit" aria-label="Submit email" className="shrink-0 text-[#111111]/80 transition hover:text-[#111111]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M5 12h13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="m13 6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {status === "ok" ? (
          <p className="mt-3 text-xs font-medium text-emerald-700">You&apos;re in. Thank you.</p>
        ) : status === "err" ? (
          <p className="mt-3 text-xs font-medium text-red-700">Please try again shortly.</p>
        ) : null}
      </form>
    </div>

  );

}


