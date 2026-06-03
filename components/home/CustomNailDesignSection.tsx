"use client";

import { useCallback, useRef, useState } from "react";
import { CUSTOM_DESIGN_STEPS } from "@/lib/custom-nail-design-steps";
import {
  ChevronDownIcon,
  FieldIconEmail,
  FieldIconNotes,
  FieldIconPhone,
  FieldIconUser,
  STEP_ICONS,
  UploadHeroIcon,
} from "@/components/home/custom-design/StepIcons";

const MAX_IMAGE_BYTES = 1_800_000;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("read failed"));
    reader.readAsDataURL(file);
  });
}

function HowItWorksTimeline() {
  return (
    <div className="mt-12 sm:mt-14">
      <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#111111] underline decoration-[#111111] decoration-2 underline-offset-[6px] sm:text-2xl">
        How It Works
      </h3>
      <ol className="relative mt-8 space-y-0">
        <div
          className="absolute left-[22px] top-6 bottom-6 w-0 border-l-2 border-dashed border-[#D8D8D8] sm:left-[26px]"
          aria-hidden
        />
        {CUSTOM_DESIGN_STEPS.map((s, i) => {
          const Icon = STEP_ICONS[i]!;
          return (
            <li key={s.step} className="relative flex gap-4 pb-8 last:pb-0 sm:gap-5">
              <Icon />
              <div className="min-w-0 flex-1 pt-1.5 sm:pt-2">
                <p className="text-sm font-bold text-[#111111] sm:text-base">
                  {s.step}. {s.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#666666] sm:text-sm">{s.body}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function CustomNailDesignSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [designImage, setDesignImage] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFile = useCallback(async (file: File | null) => {
    setErr(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErr("Please upload a JPG or PNG image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErr("Image must be under 1.8 MB. Try compressing the photo.");
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setDesignImage(dataUrl);
      setPreviewName(file.name);
    } catch {
      setErr("Could not read the image.");
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setOk(null);
    if (!designImage) {
      setErr("Please upload your nail design image.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/custom-nail-designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          notes: notes.trim(),
          designImage,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: unknown };
      if (!res.ok) {
        const raw = data.error;
        if (typeof raw === "string") setErr(raw);
        else if (raw && typeof raw === "object") {
          const parts = Object.values(raw as Record<string, string[] | undefined>)
            .flat()
            .filter(Boolean);
          setErr(parts[0] ?? "Could not submit. Check your details.");
        } else setErr("Could not submit. Please try again.");
        return;
      }
      setOk(data.message ?? "Submitted! We'll contact you soon.");
      setName("");
      setEmail("");
      setPhone("");
      setNotes("");
      setDesignImage(null);
      setPreviewName(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch {
      setErr("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const labelClass = "mb-1.5 flex items-center gap-2 text-sm font-semibold text-[#111111]";
  const inputClass =
    "w-full rounded-xl border border-[#E5E5E5] bg-[#F0F0F0] px-4 py-3 text-sm text-[#111111] placeholder:text-[#999999] outline-none transition focus:border-[#FF3E6C]/40 focus:bg-white focus:ring-2 focus:ring-[#FF3E6C]/12";

  return (
    <section className="bg-white py-8 sm:py-12 lg:py-16">
      <div className="mx-auto w-full max-w-2xl px-4 sm:max-w-3xl sm:px-6 lg:max-w-[720px]">
        <form onSubmit={submit} className="space-y-5 sm:space-y-6">
          {/* Upload */}
          <label className="flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#FF3E6C]/50 bg-[#FFF5F8] px-6 py-10 text-center transition hover:border-[#FF3E6C] hover:bg-[#FFF0F5] sm:min-h-[220px] sm:py-12">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              className="sr-only"
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            />
            {designImage ? (
              <div className="w-full max-w-sm overflow-hidden rounded-xl bg-white p-2 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={designImage}
                  alt="Your design preview"
                  className="mx-auto max-h-[200px] w-full object-contain"
                />
                {previewName ? (
                  <p className="mt-2 text-xs text-[#666666]">{previewName} — tap to change</p>
                ) : null}
              </div>
            ) : (
              <>
                <UploadHeroIcon />
                <p className="mt-5 text-lg font-bold text-[#111111] sm:text-xl">Upload Your Design</p>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[#888888]">
                  Upload your favorite nail design and we&apos;ll recreate it just for you.
                </p>
              </>
            )}
          </label>

          {/* Form fields */}
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
            <div>
              <span className={labelClass}>
                <FieldIconUser />
                Your Name
              </span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                placeholder="Enter your full name"
                autoComplete="name"
              />
            </div>
            <div>
              <span className={labelClass}>
                <FieldIconPhone />
                WhatsApp Number
              </span>
              <div className="flex gap-2">
                <span className="flex shrink-0 items-center gap-1 rounded-xl border border-[#E5E5E5] bg-[#F0F0F0] px-3 py-3 text-sm font-medium text-[#111111]">
                  +91
                  <ChevronDownIcon />
                </span>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                  placeholder="Enter your WhatsApp number"
                  autoComplete="tel"
                />
              </div>
            </div>
          </div>

          <div>
            <span className={labelClass}>
              <FieldIconEmail />
              Email Address
            </span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="Enter your email address"
              autoComplete="email"
            />
          </div>

          <div>
            <span className={labelClass}>
              <FieldIconNotes />
              Additional Notes (Optional)
            </span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className={`${inputClass} resize-y min-h-[120px]`}
              placeholder="Tell us more about your design, colors, style, etc."
            />
          </div>

          {err ? <p className="text-sm text-red-600">{err}</p> : null}
          {ok ? <p className="text-sm font-medium text-emerald-700">{ok}</p> : null}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#FF3E6C] px-6 py-4 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-[0_8px_24px_rgba(255,62,108,0.32)] transition hover:brightness-[1.03] active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Submitting…" : "Submit my design"}
          </button>
        </form>

        <HowItWorksTimeline />
      </div>
    </section>
  );
}
