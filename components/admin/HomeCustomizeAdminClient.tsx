"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { FALLBACK_HOME_CUSTOMIZE } from "@/lib/data/home-customize-constants";

export type AdminCustomizeSlide = {
  id: string;
  image: string;
  alt: string;
};

export type AdminCustomizeInitial = {
  priceStarting: number;
  slides: AdminCustomizeSlide[];
};

function newLocalSlide(): AdminCustomizeSlide {
  return {
    id: `new-${crypto.randomUUID()}`,
    image: "",
    alt: "Custom press-on nails",
  };
}

export function HomeCustomizeAdminClient({ initial }: { initial: AdminCustomizeInitial }) {
  const merged = useMemo(() => {
    const slides =
      initial.slides.length > 0 ? initial.slides : FALLBACK_HOME_CUSTOMIZE.slides.map((s) => ({
          id: s.id,
          image: s.src,
          alt: s.alt,
        }));
    return {
      priceStarting: initial.priceStarting > 0 ? initial.priceStarting : 699,
      slides,
    };
  }, [initial]);

  const [priceStarting, setPriceStarting] = useState(merged.priceStarting);
  const [slides, setSlides] = useState<AdminCustomizeSlide[]>(merged.slides);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  useEffect(() => {
    setPriceStarting(merged.priceStarting);
    setSlides(merged.slides);
  }, [merged]);

  function updateSlide(id: string, patch: Partial<AdminCustomizeSlide>) {
    setSlides((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function removeSlide(id: string) {
    setSlides((prev) => (prev.length <= 1 ? prev : prev.filter((s) => s.id !== id)));
  }

  function addSlide() {
    setSlides((prev) => [...prev, newLocalSlide()]);
  }

  function moveSlide(id: string, dir: -1 | 1) {
    setSlides((prev) => {
      const i = prev.findIndex((s) => s.id === id);
      if (i < 0) return prev;
      const j = i + dir;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      const tmp = next[i]!;
      next[i] = next[j]!;
      next[j] = tmp;
      return next;
    });
  }

  async function save() {
    setErr(null);
    setOk(null);
    const normalized = slides
      .map((s) => ({
        id: s.id.startsWith("new-") ? undefined : s.id,
        image: s.image.trim().replace(/^["'«»]+|["'«»]+$/g, "").trim(),
        alt: (s.alt ?? "").trim(),
      }))
      .filter((s) => s.image.length > 0);

    if (normalized.length === 0) {
      setErr("Add at least one image URL.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/home-customize", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          priceStarting: Math.max(0, Math.round(Number(priceStarting) || 699)),
          slides: normalized,
        }),
      });
      const data = (await res.json()) as {
        priceStarting?: number;
        slides?: { id: string; src: string; alt: string }[];
        error?: unknown;
      };
      if (!res.ok) {
        setErr(typeof data.error === "string" ? data.error : JSON.stringify(data.error ?? res.status));
        return;
      }
      if (typeof data.priceStarting === "number") setPriceStarting(data.priceStarting);
      if (Array.isArray(data.slides)) {
        setSlides(
          data.slides.map((s) => ({
            id: s.id,
            image: s.src,
            alt: s.alt,
          })),
        );
      }
      setOk("Saved — homepage customize section updates for all visitors.");
      window.setTimeout(() => setOk(null), 3200);
    } catch {
      setErr("Network error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <p className="max-w-2xl text-sm leading-relaxed text-white/70">
        Controls the home page &ldquo;Design Your Dream Nails&rdquo; block. Paste image URLs or site paths
        (e.g. <code className="font-mono text-xs">/home/customize/nails-customization-1.jpg</code>). Multiple
        images rotate on mobile and desktop with a smooth fade.
      </p>
      {err ? <p className="text-sm text-red-400">{err}</p> : null}
      {ok ? <p className="text-sm text-emerald-300">{ok}</p> : null}

      <GlassPanel className="border-white/15 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-white">Starting price</h2>
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="rounded-xl bg-[#B76E79] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save all"}
          </button>
        </div>
        <label className="mt-4 block max-w-xs text-sm text-white/80">
          Price from (₹)
          <input
            type="number"
            min={0}
            step={1}
            value={priceStarting}
            onChange={(e) => setPriceStarting(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
          />
        </label>
        <p className="mt-2 text-xs text-white/50">
          Shown as: Price just starting from ₹{priceStarting}/-
        </p>
      </GlassPanel>

      <GlassPanel className="border-white/15 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-white">Carousel images</h2>
          <button
            type="button"
            onClick={addSlide}
            className="rounded-xl border border-white/25 px-4 py-2 text-sm text-white hover:bg-white/10"
          >
            + Add image
          </button>
        </div>

        <div className="mt-5 space-y-6">
          {slides.map((s, index) => (
            <div
              key={s.id}
              className="rounded-2xl border border-white/10 bg-black/15 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
                  Slide {index + 1}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => moveSlide(s.id, -1)}
                    disabled={index === 0}
                    className="rounded-lg border border-white/20 px-2 py-1 text-xs text-white disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSlide(s.id, 1)}
                    disabled={index === slides.length - 1}
                    className="rounded-lg border border-white/20 px-2 py-1 text-xs text-white disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSlide(s.id)}
                    disabled={slides.length <= 1}
                    className="rounded-lg border border-red-400/40 px-2 py-1 text-xs text-red-300 disabled:opacity-30"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-[140px_1fr]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-black/30">
                  {s.image ? (
                    <Image src={s.image} alt={s.alt || ""} fill className="object-cover" unoptimized />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-white/40">No image</div>
                  )}
                </div>
                <div className="space-y-3">
                  <label className="block text-sm text-white/80">
                    Image URL / path
                    <input
                      value={s.image}
                      onChange={(e) => updateSlide(s.id, { image: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
                      placeholder="https://… or /home/customize/…"
                    />
                  </label>
                  <label className="block text-sm text-white/80">
                    Alt text
                    <input
                      value={s.alt}
                      onChange={(e) => updateSlide(s.id, { alt: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
                    />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlassPanel>
    </div>
  );
}
