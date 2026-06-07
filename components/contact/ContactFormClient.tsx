"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function ContactFormClient() {
  const STORAGE_KEY = "viluxora-contact-saved";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [message, setMessage] = useState("");
  const [remember, setRemember] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { name?: string; email?: string; website?: string };
      if (parsed.name) setName(parsed.name);
      if (parsed.email) setEmail(parsed.email);
      if (parsed.website) setWebsite(parsed.website);
      setRemember(true);
    } catch {
      /* ignore */
    }
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (remember) {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            website: website.trim(),
          })
        );
      } catch {
        /* ignore */
      }
    } else {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          website: website.trim(),
          message: message.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string; ok?: boolean };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Could not send your message. Please try again.");
        return;
      }
      setDone(true);
      setMessage("");
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="mt-10 rounded-2xl border border-[#FF3E6C]/20 bg-[#FFF8FA] px-6 py-8 text-[#3f3558] shadow-sm sm:px-8">
        <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#2B2B2B]">
          Message received
        </p>
        <p className="mt-4 text-sm leading-relaxed text-[#3f3558]/90">
          An admin will read your message and answer you via your email. Thank you for your patience.
        </p>
        <div className="mt-8 flex flex-col gap-3 max-sm:items-stretch sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={() => setDone(false)}
            className="rounded-full bg-[#FF3E6C] px-8 py-2.5 text-sm font-semibold text-white shadow-lg shadow-pink-500/20 transition hover:brightness-105 max-sm:w-full max-sm:text-center sm:w-auto"
          >
            Send another message
          </button>
          <Link
            href="/shop"
            className="inline-flex items-center justify-center rounded-full border border-[#FF3E6C]/35 bg-white px-6 py-2.5 text-sm font-semibold text-[#3f3558] transition hover:bg-white/90 max-sm:w-full sm:ml-4 sm:w-auto"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="mt-10 space-y-6" onSubmit={onSubmit}>
      <div className="grid gap-6 sm:grid-cols-2">
        <input
          name="name"
          placeholder="Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#2B2B2B] outline-none placeholder:text-[#2B2B2B]/45 focus:border-[#FF3E6C]/30 focus:ring-2 focus:ring-[#FF3E6C]/10"
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#2B2B2B] outline-none placeholder:text-[#2B2B2B]/45 focus:border-[#FF3E6C]/30 focus:ring-2 focus:ring-[#FF3E6C]/10"
        />
      </div>

      <input
        name="website"
        placeholder="Website (optional)"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#2B2B2B] outline-none placeholder:text-[#2B2B2B]/45 focus:border-[#FF3E6C]/30 focus:ring-2 focus:ring-[#FF3E6C]/10"
      />

      <textarea
        name="message"
        placeholder="Message"
        rows={8}
        required
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full resize-none rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#2B2B2B] outline-none placeholder:text-[#2B2B2B]/45 focus:border-[#FF3E6C]/30 focus:ring-2 focus:ring-[#FF3E6C]/10"
      />

      <label className="flex items-start gap-3 text-sm text-[#2B2B2B]/70">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="mt-1 h-5 w-5 rounded border-black/20"
        />
        <span>Save my name, email, and website in this browser for the next time I comment.</span>
      </label>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={submitting}
          className="vx-btn-luxury rounded-full bg-[#FF3E6C] px-10 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-500/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Sending…" : "Submit Now"}
        </button>
        <Link
          href="/shop"
          className="rounded-full border border-[#FF3E6C]/30 bg-white/45 px-8 py-3 text-sm font-semibold text-[#3f3558] shadow-sm backdrop-blur-md transition hover:bg-white/70"
        >
          Continue shopping
        </Link>
      </div>
    </form>
  );
}
