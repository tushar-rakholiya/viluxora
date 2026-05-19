"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useRequireLogin } from "@/lib/use-require-login";
import { compressReviewPhotoFile } from "@/lib/review-image-compress";

export type ReviewDto = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  authorName: string;
  image?: string | null;
};

export function ProductReviews({
  productId,
  initialReviews,
}: {
  productId: string;
  initialReviews: ReviewDto[];
}) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { requireLogin } = useRequireLogin();
  const modalRef = useRef<HTMLDivElement>(null);
  const [reviews, setReviews] = useState<ReviewDto[]>(initialReviews);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"rating" | "comment" | "about" | "photo" | "done">("rating");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [email, setEmail] = useState(session?.user?.email ?? "");
  const [displayName, setDisplayName] = useState(session?.user?.name ?? "");
  const [anonymous, setAnonymous] = useState(false);
  const [featureRequested, setFeatureRequested] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const avg = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  }, [reviews]);

  useEffect(() => {
    if (!open || !modalRef.current) return;
    const t = window.setTimeout(() => {
      modalRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 40);
    return () => window.clearTimeout(t);
  }, [open, step]);

  const refresh = useCallback(async () => {
    const res = await fetch(`/api/products/${productId}/reviews`);
    const data = (await res.json()) as { reviews?: ReviewDto[] };
    if (res.ok && data.reviews) setReviews(data.reviews);
  }, [productId]);

  async function submitReview() {
    setMsg(null);
    if (rating < 1 || !comment.trim() || !email.trim()) {
      setMsg("Choose a star rating and write a short comment.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          comment: comment.trim(),
          email: email.trim(),
          displayName: displayName.trim(),
          anonymous,
          featureRequested,
          ...(image ? { image } : {}),
        }),
      });
      const data = (await res.json()) as {
        error?: string | Record<string, string[] | undefined>;
        review?: ReviewDto;
        message?: string;
      };
      if (!res.ok) {
        const raw = data.error;
        let err = "Could not save review.";
        if (typeof raw === "string") {
          err = raw;
        } else if (raw && typeof raw === "object" && !Array.isArray(raw)) {
          const fe = raw as Record<string, string[] | undefined>;
          if (Array.isArray(fe.email) && fe.email[0]) err = "Please enter a valid email.";
          else if (Array.isArray(fe.image) && typeof fe.image[0] === "string") err = fe.image[0];
        }
        setMsg(err);
        setSubmitting(false);
        return;
      }
      setStep("done");
      setMsg(data.message ?? null);
      await refresh(); // approved reviews only; this won't show until admin approves
    } catch {
      setMsg("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-16 border-t border-[#F8C8DC]/60 pt-12">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#2B2B2B]">
            Customer Review
          </h2>
          {reviews.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="flex gap-0.5" aria-hidden>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className={`text-lg ${n <= Math.round(avg) ? "text-[#FF3E6C]" : "text-[#FF3E6C]/22"}`}
                  >
                    ★
                  </span>
                ))}
              </div>
              <p className="text-sm text-[#2B2B2B]/60">
                {reviews.length} review{reviews.length === 1 ? "" : "s"} · {avg.toFixed(1)} / 5
              </p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-[#2B2B2B]/65">Be the first to write a review.</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            if (!requireLogin(pathname ?? `/product`)) return;
            setOpen(true);
            setStep("rating");
            setMsg(null);
            setRating(0);
            setComment("");
            setEmail(session?.user?.email ?? "");
            setDisplayName(session?.user?.name ?? "");
            setAnonymous(false);
            setFeatureRequested(false);
            setImage(null);
          }}
          className="shrink-0 rounded-lg bg-[#FF3E6C] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e63662]"
        >
          Write A Review
        </button>
      </div>

      {open ? (
        <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/40 p-4 pt-[max(4.5rem,env(safe-area-inset-top))] pb-10 sm:pt-20">
          <div
            ref={modalRef}
            className="my-auto w-full max-w-lg scroll-mt-24 rounded-2xl bg-white p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-[#2B2B2B]">
                  {step === "rating"
                    ? "How would you rate this product?"
                    : step === "comment"
                      ? "Tell us more"
                      : step === "about"
                        ? "About you"
                        : step === "photo"
                          ? "Share a picture"
                          : "Thanks for your review!"}
                </p>
                {step === "done" ? (
                  <p className="mt-1 text-sm text-[#2B2B2B]/70">
                    {msg ??
                      "We are processing it and it will appear on the store soon. This helps us keep reviews authentic."}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-[#2B2B2B]/60">
                    {step === "rating"
                      ? "We would love it if you would share a bit about your experience."
                      : step === "comment"
                        ? "Review content (required)."
                        : step === "about"
                          ? "Email is required. Name is optional."
                          : "Photo is optional."}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1 text-xl leading-none text-black/50 hover:text-black"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {step === "rating" ? (
              <div className="mt-6">
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className={`text-4xl ${n <= rating ? "text-[#FF3E6C]" : "text-[#FF3E6C]/22"}`}
                      aria-label={`${n} stars`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <div className="mt-8 flex items-center justify-between">
                  <span className="text-sm text-[#2B2B2B]/50">Poor</span>
                  <span className="text-sm text-[#2B2B2B]/50">Great</span>
                </div>
                <div className="mt-8 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep("comment")}
                    className="rounded-xl bg-[#2B2B2B] px-6 py-2.5 text-sm font-semibold text-white"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : step === "comment" ? (
              <div className="mt-6">
                <label className="text-sm font-medium text-[#2B2B2B]">Review content (Required)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={6}
                  className="mt-2 w-full rounded-xl border border-black/20 px-3 py-2 text-sm outline-none focus:border-[#FF3E6C]/60"
                />
                {msg ? <p className="mt-2 text-sm text-red-600">{msg}</p> : null}
                <div className="mt-6 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep("rating")}
                    className="text-sm font-medium text-[#2B2B2B]/75 hover:underline"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep("about")}
                    className="rounded-xl bg-[#2B2B2B] px-6 py-2.5 text-sm font-semibold text-white"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : step === "about" ? (
              <div className="mt-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-[#2B2B2B]">Email address (Required)</label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="mt-2 w-full rounded-xl border border-black/20 px-3 py-2 text-sm outline-none focus:border-[#FF3E6C]/60"
                  />
                  <p className="mt-1 text-xs text-[#2B2B2B]/45">We respect your privacy.</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-[#2B2B2B]">Display name (Optional)</label>
                  <input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Display name"
                    className="mt-2 w-full rounded-xl border border-black/20 px-3 py-2 text-sm outline-none focus:border-[#FF3E6C]/60"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-[#2B2B2B]/75">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                  />
                  Post review as anonymous
                </label>
                <label className="flex items-center gap-2 text-sm text-[#2B2B2B]/75">
                  <input
                    type="checkbox"
                    checked={featureRequested}
                    onChange={(e) => setFeatureRequested(e.target.checked)}
                  />
                  Allow admin to feature this review on the home page
                </label>
                {msg ? <p className="text-sm text-red-600">{msg}</p> : null}
                <div className="mt-6 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep("comment")}
                    className="text-sm font-medium text-[#2B2B2B]/75 hover:underline"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep("photo")}
                    className="rounded-xl bg-[#2B2B2B] px-6 py-2.5 text-sm font-semibold text-white"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : step === "photo" ? (
              <div className="mt-6">
                <div className="rounded-xl border border-dashed border-black/25 p-8 text-center">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="mx-auto max-w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#2B2B2B] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
                    onChange={async (e) => {
                      const input = e.target;
                      const f = input.files?.[0];
                      setMsg(null);
                      if (!f) return;
                      if (f.size > 12_000_000) {
                        setMsg("Please choose an image under 12MB.");
                        return;
                      }
                      try {
                        const dataUrl = await compressReviewPhotoFile(f);
                        setImage(dataUrl);
                      } catch {
                        setMsg(
                          "Could not use this image. Try a JPG or PNG under a few MB, or continue without a photo.",
                        );
                        setImage(null);
                      }
                      input.value = "";
                    }}
                  />
                  {image ? <p className="mt-2 text-xs text-emerald-700">Photo ready to send.</p> : null}
                </div>
                {msg ? <p className="mt-2 text-sm text-red-600">{msg}</p> : null}
                <div className="mt-6 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep("about")}
                    className="text-sm font-medium text-[#2B2B2B]/75 hover:underline"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={submitReview}
                    className="rounded-xl bg-[#2B2B2B] px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {submitting ? "Sending…" : "Submit"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-[#2B2B2B] px-10 py-2.5 text-sm font-semibold text-white"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {reviews.length > 0 ? (
        <ul className="mx-auto mt-12 max-w-3xl space-y-10">
          {reviews.map((r) => (
            <li key={r.id} className="text-sm">
              <div className="flex gap-0.5 text-xl leading-none text-[#FF3E6C]" aria-hidden>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className={n <= r.rating ? "" : "text-[#FF3E6C]/22"}>
                    ★
                  </span>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-[#2B2B2B]" aria-hidden>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <span className="font-semibold text-[#2B2B2B]">{r.authorName}</span>
                <span className="text-xs text-[#2B2B2B]/40">
                  {new Date(r.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-wrap leading-relaxed text-[#2B2B2B]">{r.comment}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
