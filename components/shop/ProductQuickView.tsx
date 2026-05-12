"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useQuickView } from "@/context/quick-view-context";
import { useRouter } from "next/navigation";
import { formatInr } from "@/lib/format";
import { AddToCartButton } from "@/components/shop/AddToCartButton";
import type { ClientProduct } from "@/lib/serialize";
import {
  isSlugEnabled,
  mergeShapeOptions,
  mergeSizeOptions,
} from "@/lib/nail-variants";
import { defaultNailSelections } from "@/lib/product-default-variants";

export function ProductQuickView() {
  const { slug, preview, close, getCached, setCached } = useQuickView();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [product, setProduct] = useState<ClientProduct | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imgIdx, setImgIdx] = useState(0);
  const [imgDir, setImgDir] = useState(1);
  const [hoverNav, setHoverNav] = useState(false);

  useEffect(() => {
    if (!slug) {
      setProduct(null);
      setError(null);
      return;
    }
    setImgIdx(0);
    setImgDir(1);
    let cancelled = false;
    const cached = getCached(slug);
    if (cached) setProduct(cached);
    else if (preview?.slug === slug) {
      setProduct((prev) => prev ?? (null as ClientProduct | null));
    }
    setLoading(!cached);
    setError(null);
    (async () => {
      try {
        if (cached) return;
        const res = await fetch(`/api/products/slug/${encodeURIComponent(slug)}`);
        const data = (await res.json()) as { product?: ClientProduct; error?: string };
        if (cancelled) return;
        if (!res.ok || !data.product) {
          setError(data.error ?? "Could not load product.");
          setProduct(null);
          return;
        }
        setProduct(data.product);
        setCached(slug, data.product);
      } catch {
        if (!cancelled) setError("Network error.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, preview, getCached, setCached]);

  const [shape, setShape] = useState("");
  const [size, setSize] = useState("");

  useEffect(() => {
    if (!product) return;
    const d = defaultNailSelections(product);
    setShape(d.nailShape ?? mergeShapeOptions(product.extraShapes ?? [])[0]?.slug ?? "");
    setSize(d.nailSize ?? mergeSizeOptions(product.extraSizes ?? [])[0]?.slug ?? "");
  }, [product]);

  useEffect(() => {
    if (!slug) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [slug, close]);

  const imgs = product?.images ?? preview?.images ?? [];
  const mainImg = imgs[imgIdx] ?? imgs[0] ?? "";
  const remote = mainImg.startsWith("http");
  const canNav = imgs.length > 1;

  const shapeOpts = useMemo(
    () => (product ? mergeShapeOptions(product.extraShapes ?? []) : []),
    [product]
  );
  const sizeOpts = useMemo(
    () => (product ? mergeSizeOptions(product.extraSizes ?? []) : []),
    [product]
  );

  const shapeRows = useMemo(() => {
    if (!product) return [];
    const en = product.enabledShapes ?? [];
    return shapeOpts.map((o) => ({
      ...o,
      available: isSlugEnabled(en, o.slug, shapeOpts.map((x) => x.slug)),
    }));
  }, [product, shapeOpts]);

  const sizeRows = useMemo(() => {
    if (!product) return [];
    const en = product.enabledSizes ?? [];
    return sizeOpts.map((o) => ({
      ...o,
      available: isSlugEnabled(en, o.slug, sizeOpts.map((x) => x.slug)),
    }));
  }, [product, sizeOpts]);

  const canAdd = useMemo(() => {
    if (!product) return false;
    const shOk =
      shapeRows.length === 0 || shapeRows.some((s) => s.slug === shape && s.available);
    const szOk = sizeRows.length === 0 || sizeRows.some((s) => s.slug === size && s.available);
    return shOk && szOk && !!mainImg;
  }, [product, shapeRows, sizeRows, shape, size, mainImg]);

  const dur = reduceMotion ? 0 : 0.22;
  const ease = [0.22, 1, 0.36, 1] as const;

  const imgVariants = {
    enter: (d: number) => ({
      opacity: reduceMotion ? 1 : 0,
      x: reduceMotion ? 0 : d * 26,
      scale: reduceMotion ? 1 : 0.986,
    }),
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (d: number) => ({
      opacity: reduceMotion ? 1 : 0,
      x: reduceMotion ? 0 : d * -26,
      scale: reduceMotion ? 1 : 0.986,
    }),
  };

  return (
    <AnimatePresence mode="wait">
      {slug ? (
        <>
          <motion.button
            type="button"
            aria-label="Close quick view"
            className="fixed inset-0 z-[85] bg-black/30 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: dur, ease }}
            onClick={close}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="qv-title"
            className="fixed left-1/2 top-1/2 z-[90] w-[min(92vw,880px)] max-h-[88vh] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl vx-glass-strong border border-white/80 shadow-2xl shadow-rose-900/25"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: dur + 0.04, ease }}
          >
            <div className="grid max-h-[88vh] md:grid-cols-2 md:gap-0">
              <div
                className="group/qv relative aspect-square bg-[#FDEEF4] md:aspect-auto md:min-h-[420px]"
                onMouseEnter={() => setHoverNav(true)}
                onMouseLeave={() => setHoverNav(false)}
              >
                {loading ? (
                  <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#F8C8DC]/40 to-white/80" />
                ) : mainImg ? (
                  <AnimatePresence mode="wait" initial={false} custom={imgDir}>
                    <motion.div
                      key={`${imgIdx}-${mainImg}`}
                      custom={imgDir}
                      variants={imgVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: reduceMotion ? 0.08 : dur + 0.02, ease }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={mainImg}
                        alt={product?.name ?? ""}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 92vw, 440px"
                        unoptimized={remote}
                        priority
                      />
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <div className="flex h-full min-h-[280px] items-center justify-center text-[#2B2B2B]/35">
                    No image
                  </div>
                )}
                {canNav && !loading && mainImg ? (
                  <>
                    <button
                      type="button"
                      className={`absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF3E6C] text-lg text-white shadow-lg shadow-pink-500/20 transition ${
                        hoverNav ? "opacity-100" : "pointer-events-none opacity-0"
                      }`}
                      aria-label="Previous image"
                      onClick={(e) => {
                        e.stopPropagation();
                        setImgDir(-1);
                        setImgIdx((i) => (i - 1 + imgs.length) % imgs.length);
                      }}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className={`absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF3E6C] text-lg text-white shadow-lg shadow-pink-500/20 transition ${
                        hoverNav ? "opacity-100" : "pointer-events-none opacity-0"
                      }`}
                      aria-label="Next image"
                      onClick={(e) => {
                        e.stopPropagation();
                        setImgDir(1);
                        setImgIdx((i) => (i + 1) % imgs.length);
                      }}
                    >
                      ›
                    </button>
                  </>
                ) : null}
              </div>

              <div className="flex max-h-[88vh] flex-col overflow-y-auto border-t border-white/50 md:border-l md:border-t-0">
                <div className="flex items-start justify-between gap-3 p-6 pb-2">
                  <div className="min-w-0">
                    {product?.category ? (
                      <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FF3E6C]/90">
                        {product.category}
                      </p>
                    ) : null}
                    <h2
                      id="qv-title"
                      className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#2B2B2B] sm:text-3xl"
                    >
                      {product?.name ?? preview?.name ?? (loading ? "…" : "Product")}
                    </h2>
                    {product?.price ?? preview?.price ? (
                      <p className="mt-3 text-xl text-[#FF3E6C]">
                        {formatInr((product?.price ?? preview?.price) as number)}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={close}
                    className="shrink-0 rounded-full border border-white/60 bg-white/50 p-2 text-2xl leading-none text-[#2B2B2B]/60 backdrop-blur-md transition hover:scale-105 hover:bg-white/80"
                    aria-label="Close"
                  >
                    ×
                  </button>
                </div>

                <div className="px-6 pt-0">
                  {error ? <p className="text-sm text-red-600">{error}</p> : null}
                  {!loading && product ? (
                    <p className="line-clamp-4 text-sm leading-relaxed text-[#2B2B2B]/75">
                      {product.description ||
                        "Premium reusable press-on nails by Vi.Luxora — lightweight, comfortable, and crafted for a luxury finish."}
                    </p>
                  ) : loading ? (
                    <div className="space-y-2">
                      <div className="h-3 w-full rounded bg-white/50" />
                      <div className="h-3 w-4/5 rounded bg-white/50" />
                      <div className="h-3 w-3/5 rounded bg-white/50" />
                    </div>
                  ) : null}
                </div>

                {!loading && product && shapeRows.length > 0 ? (
                  <div className="px-6 pt-4">
                    <p className="text-xs font-semibold text-[#2B2B2B]">
                      Nail shape:{" "}
                      <span className="text-[#FF3E6C]">
                        {shapeRows.find((s) => s.slug === shape)?.label ?? shape}
                      </span>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {shapeRows.map((o) => (
                        <button
                          key={o.slug}
                          type="button"
                          disabled={!o.available}
                          onClick={() => o.available && setShape(o.slug)}
                          className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                            o.slug === shape
                              ? "bg-[#FF3E6C] text-white"
                              : o.available
                                ? "bg-white/70 text-[#2B2B2B] ring-1 ring-[#F8C8DC]/70"
                                : "cursor-not-allowed bg-[#eee] text-[#999] line-through"
                          }`}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {!loading && product && sizeRows.length > 0 ? (
                  <div className="px-6 pt-3">
                    <p className="text-xs font-semibold text-[#2B2B2B]">
                      Size:{" "}
                      <span className="text-[#FF3E6C]">
                        {sizeRows.find((s) => s.slug === size)?.label ?? size}
                      </span>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {sizeRows.map((o) => (
                        <button
                          key={o.slug}
                          type="button"
                          disabled={!o.available}
                          onClick={() => o.available && setSize(o.slug)}
                          className={`min-w-[2.25rem] rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                            o.slug === size
                              ? "bg-[#FF3E6C] text-white"
                              : o.available
                                ? "bg-white/70 text-[#2B2B2B] ring-1 ring-[#F8C8DC]/70"
                                : "cursor-not-allowed bg-[#eee] text-[#999] line-through"
                          }`}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="mt-auto flex flex-col gap-3 p-6 pt-6">
                  {product && mainImg ? (
                    <AddToCartButton
                      disabled={!canAdd}
                      product={{
                        _id: String(product._id),
                        slug: product.slug,
                        name: product.name,
                        price: product.price,
                        image: mainImg,
                        nailShape: shape || undefined,
                        nailSize: size || undefined,
                      }}
                      onAdded={() => {
                        close();
                        router.push("/cart");
                      }}
                    />
                  ) : null}
                  {product ? (
                    <Link
                      href={`/product/${product.slug}`}
                      onClick={close}
                      className="text-center text-sm font-medium text-[#FF3E6C] underline-offset-4 transition hover:underline"
                    >
                      View full product page
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
