"use client";

import { useCallback, useRef, useState } from "react";
import { CUSTOM_DESIGN_STEPS } from "@/lib/custom-nail-design-steps";
import {
  ChevronLeftIcon,
  FieldIconEmail,
  FieldIconNotes,
  FieldIconPhone,
  FieldIconUser,
  STEP_ICONS,
  UploadCloudIcon,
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

function HowItWorksPanel({ stepIndex }: { stepIndex: number }) {
  const step = CUSTOM_DESIGN_STEPS[stepIndex]!;
  const Icon = STEP_ICONS[stepIndex]!;

  return (
    <div className="rounded-2xl border border-[#F0F0F0] bg-white p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <Icon />
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#FF3E6C]">Step {step.step}</p>
          <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold text-[#111111] sm:text-2xl">
            {step.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#666666] sm:text-base">{step.body}</p>
        </div>
      </div>
    </div>
  );
}

export function CustomNailDesignSection() {
  const [activeStep, setActiveStep] = useState(0);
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

  const goPrev = () => setActiveStep((s) => Math.max(0, s - 1));
  const goNext = () => setActiveStep((s) => Math.min(4, s + 1));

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
      setActiveStep(0);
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

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-[#E8E8E8] bg-[#F5F5F5] px-4 py-3 text-sm text-[#111111] outline-none transition focus:border-[#FF3E6C]/50 focus:bg-white focus:ring-2 focus:ring-[#FF3E6C]/15";

  return (
    <section className="bg-white py-8 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-6xl px-3 sm:px-6 lg:px-8">
        <div className="flex gap-3 sm:gap-6 lg:gap-8">
          {/* Left: back arrow + steps 1–5 */}
          <div className="flex w-14 shrink-0 flex-col items-center sm:w-16 lg:w-20">
            <button
              type="button"
              onClick={goPrev}
              disabled={activeStep === 0}
              aria-label="Previous step"
              className="mb-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E8E8] bg-white text-[#111111] shadow-sm transition hover:border-[#FF3E6C]/40 disabled:cursor-not-allowed disabled:opacity-30 sm:h-11 sm:w-11"
            >
              <ChevronLeftIcon />
            </button>

            <div className="relative flex flex-1 flex-col items-center gap-0">
              <div
                className="absolute left-1/2 top-2 bottom-2 w-0 -translate-x-1/2 border-l-2 border-dashed border-[#E0E0E0]"
                aria-hidden
              />
              {CUSTOM_DESIGN_STEPS.map((s, i) => {
                const Icon = STEP_ICONS[i]!;
                const on = i === activeStep;
                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => setActiveStep(i)}
                    aria-label={`Step ${s.step}: ${s.title}`}
                    aria-current={on ? "step" : undefined}
                    className={`relative z-[1] mb-3 flex flex-col items-center gap-1 last:mb-0 sm:mb-4 ${
                      on ? "opacity-100" : "opacity-55 hover:opacity-80"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold sm:text-xs ${
                        on ? "bg-[#FF3E6C] text-white" : "bg-[#F0F0F0] text-[#666666]"
                      }`}
                    >
                      {s.step}
                    </span>
                    <Icon />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main content */}
          <div className="min-w-0 flex-1">
            {activeStep === 0 ? (
              <form onSubmit={submit} className="space-y-6">
                <label
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#FF3E6C]/45 bg-[#FFF3F8] px-4 py-10 text-center transition hover:border-[#FF3E6C] hover:bg-[#FFF3F8]/80"
                >
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    className="sr-only"
                    onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                  />
                  {designImage ? (
                    <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-xl bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={designImage} alt="Your design preview" className="h-full w-full object-contain" />
                    </div>
                  ) : (
                    <>
                      <UploadCloudIcon />
                      <p className="mt-4 text-lg font-bold text-[#111111]">Upload Your Design</p>
                      <p className="mt-2 max-w-md text-sm text-[#666666]">
                        Upload your favorite nail design and we&apos;ll recreate it just for you.
                      </p>
                    </>
                  )}
                  {previewName ? (
                    <p className="mt-3 text-xs text-[#666666]">{previewName} — tap to change</p>
                  ) : null}
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-[#111111]">
                    <span className="flex items-center gap-2">
                      <FieldIconUser className="text-[#111111]" />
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
                  </label>
                  <label className="block text-sm font-semibold text-[#111111]">
                    <span className="flex items-center gap-2">
                      <FieldIconPhone className="text-[#111111]" />
                      WhatsApp Number
                    </span>
                    <div className="mt-1.5 flex gap-2">
                      <span className="flex shrink-0 items-center rounded-xl border border-[#E8E8E8] bg-[#F5F5F5] px-3 text-sm font-medium text-[#666666]">
                        +91
                      </span>
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className={`${inputClass} mt-0 flex-1`}
                        placeholder="Enter your WhatsApp number"
                        autoComplete="tel"
                      />
                    </div>
                  </label>
                </div>

                <label className="block text-sm font-semibold text-[#111111]">
                  <span className="flex items-center gap-2">
                    <FieldIconEmail className="text-[#111111]" />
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
                </label>

                <label className="block text-sm font-semibold text-[#111111]">
                  <span className="flex items-center gap-2">
                    <FieldIconNotes className="text-[#111111]" />
                    Additional Notes (Optional)
                  </span>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                    className={`${inputClass} resize-y`}
                    placeholder="Tell us more about your design, colors, style, etc."
                  />
                </label>

                {err ? <p className="text-sm text-red-600">{err}</p> : null}
                {ok ? <p className="text-sm font-medium text-emerald-700">{ok}</p> : null}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-xl bg-[#FF3E6C] px-6 py-4 text-sm font-bold uppercase tracking-wide text-white shadow-[0_10px_28px_rgba(255,62,108,0.35)] transition hover:brightness-105 disabled:opacity-60"
                >
                  {busy ? "Submitting…" : "Submit my design"}
                </button>
              </form>
            ) : (
              <HowItWorksPanel stepIndex={activeStep} />
            )}

            {/* How it works — full timeline below form on step 1, compact hint on other steps */}
            <div className="mt-10 border-t border-[#F0F0F0] pt-8">
              <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#111111] underline decoration-[#FF3E6C]/30 decoration-2 underline-offset-4 sm:text-2xl">
                How It Works
              </h3>
              <ul className="mt-6 space-y-6">
                {CUSTOM_DESIGN_STEPS.map((s, i) => {
                  const Icon = STEP_ICONS[i]!;
                  return (
                    <li key={s.step} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <Icon />
                        {i < CUSTOM_DESIGN_STEPS.length - 1 ? (
                          <div className="mt-2 w-0 flex-1 border-l-2 border-dashed border-[#E0E0E0] min-h-[24px]" aria-hidden />
                        ) : null}
                      </div>
                      <div className="pb-2 pt-1">
                        <p className="font-semibold text-[#111111]">
                          {s.step}. {s.title}
                        </p>
                        <p className="mt-1 text-sm text-[#666666]">{s.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              {activeStep < 4 ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="mt-6 text-sm font-semibold text-[#FF3E6C] hover:underline"
                >
                  Next step →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveStep(0)}
                  className="mt-6 text-sm font-semibold text-[#FF3E6C] hover:underline"
                >
                  ← Back to upload form
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
