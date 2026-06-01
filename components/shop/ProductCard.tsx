"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LUX_EASE_OUT } from "@/lib/motion-presets";
import { useQuickView } from "@/context/quick-view-context";
import { useRequireLogin } from "@/lib/use-require-login";
import { useProductCardReveal } from "@/components/shop/product-card-reveal-context";
import { formatRsInr } from "@/lib/format";
import { isProductImageUnoptimized } from "@/lib/product-images";
import { dispatchWishlistChanged, dispatchWishlistItemAdded } from "@/lib/wishlist-events";

export type ProductCardProduct = {
  _id: string;
  slug: string;
  name: string;
  price: number;
  images: string[];
  badge?: string;
  /** First purchasable shape/size for quick cart adds */
  defaultNailShape?: string;
  defaultNailSize?: string;
};

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function HeartOutline({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

const actionHidden =
  "pointer-events-none opacity-0 translate-y-5 scale-[0.94] motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:pointer-events-auto motion-reduce:opacity-100 motion-reduce:translate-y-0 motion-reduce:scale-100";
/** Mobile: no translate-y — bottom “Select options” was clipped by overflow-hidden. */
const actionHiddenTouch =
  "pointer-events-none opacity-0 scale-[0.96] motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]";
const actionVisible =
  "pointer-events-auto opacity-100 translate-y-0 scale-100 motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]";

/** Mobile: keep primary visible briefly, then crossfade to image 2 (ms). */
const MOBILE_PRIMARY_HOLD_MS = 520;
const MOBILE_ALT_FADE_MS = 780;
const MOBILE_SCROLL_CANCEL_PX = 18;

function overlayActionClass(
  revealed: boolean,
  touch: boolean,
  reduce: boolean,
  list: boolean,
): string {
  if (reduce || list) return actionVisible;
  if (revealed) return actionVisible;
  if (touch) return actionHiddenTouch;
  return `${actionHidden} lg:group-hover/card:pointer-events-auto lg:group-hover/card:opacity-100 lg:group-hover/card:translate-y-0 lg:group-hover/card:scale-100`;
}

export function ProductCard({
  product,
  variant = "grid",
  disableHoverMotion = false,
}: {
  product: ProductCardProduct;
  variant?: "grid" | "list" | "wishlist";
  /** Use in horizontal carousels so hover lift does not stack over the next slide on mobile */
  disableHoverMotion?: boolean;
}) {
  const productHref = `/product/${encodeURIComponent(product.slug)}`;
  const { open: openQuickView } = useQuickView();
  const { requireLogin } = useRequireLogin();
  const reduce = useReducedMotion();
  const imgs = product.images ?? [];
  /** Cards: image 1 = main; image 2 = hover swap only (full gallery on product page zoom). */
  const primary = imgs[0]?.trim() || "/logo-viluxora.svg";
  const secondary = imgs.length > 1 ? imgs[1]!.trim() : undefined;
  const primaryUnopt = isProductImageUnoptimized(primary);
  const secondaryUnopt = secondary ? isProductImageUnoptimized(secondary) : false;

  const [wishPulse, setWishPulse] = useState(false);
  const [wishSaved, setWishSaved] = useState(false);
  const [wishLoading, setWishLoading] = useState(false);
  const [eyePulse, setEyePulse] = useState(false);
  const revealCtx = useProductCardReveal();
  const [localRevealed, setLocalRevealed] = useState(false);
  const [touchUi, setTouchUi] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef({ x: 0, y: 0, moved: false });
  const altTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blockLinkNavRef = useRef(false);
  const [altImageVisible, setAltImageVisible] = useState(false);

  const actionsRevealed = revealCtx ? revealCtx.activeId === product._id : localRevealed;

  const setRevealed = useCallback(
    (on: boolean) => {
      if (variant === "list") return;
      if (revealCtx) {
        if (on) revealCtx.reveal(product._id);
        else if (revealCtx.activeId === product._id) revealCtx.hide();
      } else {
        setLocalRevealed(on);
      }
    },
    [revealCtx, product._id, variant]
  );

  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    const sync = () => setTouchUi(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!actionsRevealed || variant === "list") return;
    const onPointerDown = (e: PointerEvent) => {
      if (!cardRef.current?.contains(e.target as Node)) {
        setRevealed(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [actionsRevealed, variant, setRevealed]);

  useEffect(() => {
    if (altTimerRef.current) {
      clearTimeout(altTimerRef.current);
      altTimerRef.current = null;
    }

    if (!secondary || variant === "list") {
      setAltImageVisible(false);
      return;
    }

    if (reduce) {
      setAltImageVisible(actionsRevealed);
      return;
    }

    if (!touchUi) {
      setAltImageVisible(actionsRevealed);
      return;
    }

    if (actionsRevealed) {
      setAltImageVisible(false);
      altTimerRef.current = setTimeout(() => {
        setAltImageVisible(true);
      }, MOBILE_PRIMARY_HOLD_MS);
      return () => {
        if (altTimerRef.current) clearTimeout(altTimerRef.current);
      };
    }

    altTimerRef.current = setTimeout(() => setAltImageVisible(false), 120);
    return () => {
      if (altTimerRef.current) clearTimeout(altTimerRef.current);
    };
  }, [actionsRevealed, secondary, touchUi, reduce, variant]);

  const showAltImage =
    Boolean(secondary) &&
    (touchUi && !reduce ? altImageVisible : actionsRevealed);

  const imageFadeClass =
    "ease-[cubic-bezier(0.22,1,0.36,1)] max-lg:transition-opacity max-lg:duration-[780ms] lg:transition-[opacity,transform] lg:duration-500";

  const preventMobileLinkNav = useCallback(
    (e: React.MouseEvent) => {
      if (touchUi && blockLinkNavRef.current) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    [touchUi],
  );

  const overlayCls = overlayActionClass(
    actionsRevealed,
    touchUi,
    Boolean(reduce),
    variant === "list",
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (variant === "list" || !touchUi) return;
      const t = e.touches[0];
      if (!t) return;
      touchRef.current = { x: t.clientX, y: t.clientY, moved: false };
    },
    [variant, touchUi],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (variant === "list" || !touchUi) return;
      const t = e.touches[0];
      if (!t) return;
      const dx = Math.abs(t.clientX - touchRef.current.x);
      const dy = Math.abs(t.clientY - touchRef.current.y);
      if (dx > MOBILE_SCROLL_CANCEL_PX || dy > MOBILE_SCROLL_CANCEL_PX) {
        touchRef.current.moved = true;
      }
    },
    [variant, touchUi],
  );

  const handleTouchEnd = useCallback(() => {
    if (variant === "list" || !touchUi) return;
    if (touchRef.current.moved) {
      setRevealed(false);
      return;
    }
    setRevealed(true);
    blockLinkNavRef.current = true;
    window.setTimeout(() => {
      blockLinkNavRef.current = false;
    }, MOBILE_PRIMARY_HOLD_MS + MOBILE_ALT_FADE_MS + 200);
  }, [variant, touchUi, setRevealed]);

  async function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!requireLogin(`/product/${product.slug}`)) return;
    setWishPulse(true);
    window.setTimeout(() => setWishPulse(false), 280);
    setWishLoading(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id }),
      });
      if (res.ok) {
        setWishSaved(true);
        dispatchWishlistChanged();
        dispatchWishlistItemAdded();
        window.setTimeout(() => setWishSaved(false), 1400);
      }
    } finally {
      setWishLoading(false);
    }
  }

  const wishAnim =
    reduce
      ? undefined
      : wishSaved
        ? { scale: [1, 1.28, 1], rotate: [0, -10, 10, 0] }
        : wishPulse
          ? { scale: [1, 1.14, 1] }
          : undefined;

  function quickView(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setEyePulse(true);
    window.setTimeout(() => setEyePulse(false), 240);
    openQuickView(product.slug, { name: product.name, price: product.price, images: product.images ?? [] });
  }

  const showBadge = product.badge?.trim();
  const showOverlayActions = variant !== "list";

  const mediaWishlistClasses =
    "relative w-full shrink-0 overflow-hidden rounded-2xl bg-transparent shadow-none ring-0 transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:shadow-[0_18px_44px_rgba(255,79,160,0.14)] aspect-square w-full group-hover/card:scale-[1.02]";

  const mediaDefaultClasses = `relative w-full shrink-0 overflow-hidden rounded-[20px] bg-[#FFF3F8] shadow-[0_10px_30px_rgba(0,0,0,0.05)] ring-1 ring-[#F0F0F0] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] max-lg:shadow-[0_8px_24px_rgba(0,0,0,0.04)] lg:group-hover/card:shadow-[0_22px_52px_rgba(0,0,0,0.1)] lg:group-hover/card:ring-[#FFD6E8]/90 max-lg:group/card ${
    variant === "list"
      ? "mx-auto aspect-square max-w-[min(280px,100%)] sm:mx-0 sm:max-w-none sm:w-64 lg:w-[280px]"
      : "aspect-square w-full rounded-[20px]"
  }`;

  const media = (
    <div className={variant === "wishlist" ? mediaWishlistClasses : mediaDefaultClasses}>
      <Link
        href={productHref}
        className="group/img absolute inset-0 z-0 block"
        onClick={preventMobileLinkNav}
      >
        <div className="relative h-full w-full">
          <div className="absolute inset-0">
            <Image
              src={primary}
              alt={product.name}
              fill
              className={`object-cover ${imageFadeClass} ${
                secondary
                  ? showAltImage
                    ? "opacity-0"
                    : "opacity-100 lg:group-hover/img:opacity-0"
                  : "lg:group-hover/card:scale-[1.05]"
              }`}
              sizes={
                variant === "list"
                  ? "(max-width:640px) 280px, 280px"
                  : "(max-width: 640px) 90vw, (max-width: 1280px) 33vw, 360px"
              }
              loading="lazy"
              unoptimized={primaryUnopt}
            />
          </div>
          {secondary ? (
            <Image
              src={secondary}
              alt=""
              fill
              className={`absolute inset-0 z-[1] object-cover ${imageFadeClass} ${
                showAltImage ? "opacity-100" : "opacity-0 lg:group-hover/img:opacity-100"
              }`}
              sizes={
                variant === "list"
                  ? "(max-width:640px) 280px, 280px"
                  : "(max-width: 640px) 90vw, (max-width: 1280px) 33vw, 360px"
              }
              loading="lazy"
              unoptimized={secondaryUnopt}
            />
          ) : null}
        </div>
      </Link>
      {showBadge ? (
        <span className="pointer-events-none absolute left-3 top-3 z-10 max-w-[85%] truncate rounded-full bg-[#FF3E6C] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-[0_10px_24px_rgba(255,62,108,0.35)]">
          {showBadge}
        </span>
      ) : null}
      {showOverlayActions ? (
        <>
          <div className="absolute right-2 top-2 z-20 flex flex-col gap-1.5 sm:right-3 sm:top-3 sm:gap-2">
            <motion.button
              type="button"
              onClick={toggleWishlist}
              disabled={wishLoading}
              className={`vx-product-wishlist-blink relative flex h-9 w-9 items-center justify-center rounded-full border shadow-[0_10px_30px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.03] transition sm:h-10 sm:w-10 ${overlayCls} ${
                wishSaved
                  ? "border-[#FF3E6C] bg-[#FFF3F8] text-[#FF3E6C]"
                  : "border-[#F0F0F0] bg-white text-[#111111] hover:border-[#FFD6E8] hover:bg-[#FFF3F8] hover:text-[#FF3E6C] active:bg-[#FF3E6C] active:text-white"
              }`}
              aria-label={wishSaved ? "Saved to wishlist" : "Add to wishlist"}
              title="Wishlist"
              whileTap={reduce ? undefined : { scale: 0.9 }}
              animate={wishAnim}
              transition={{ duration: 0.38, ease: LUX_EASE_OUT }}
            >
              {wishSaved && !reduce ? (
                <motion.span
                  className="pointer-events-none absolute inset-0 rounded-full bg-[#FF3E6C]/25"
                  initial={{ opacity: 0.6, scale: 0.8 }}
                  animate={{ opacity: 0, scale: 1.5 }}
                  transition={{ duration: 0.5, ease: LUX_EASE_OUT }}
                  aria-hidden
                />
              ) : null}
              <HeartOutline
                className={`relative z-[1] shrink-0 transition ${wishSaved ? "fill-[#FF3E6C] text-[#FF3E6C]" : ""}`}
              />
            </motion.button>
            <motion.button
              type="button"
              onClick={quickView}
              className={`vx-product-action-blink flex h-9 w-9 items-center justify-center rounded-full border border-[#F0F0F0] bg-white text-[#111111] shadow-[0_10px_30px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.03] transition hover:border-[#FFD6E8] hover:bg-[#FFF3F8] hover:text-[#FF3E6C] active:bg-[#FF3E6C] active:text-white sm:h-10 sm:w-10 ${overlayCls} motion-safe:delay-75`}
              aria-label="Quick view"
              title="Quick view"
              whileTap={reduce ? undefined : { scale: 0.92 }}
              animate={eyePulse && !reduce ? { scale: [1, 1.08, 1] } : undefined}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <EyeIcon />
            </motion.button>
          </div>
          <Link
            href={productHref}
            className={`absolute inset-x-2 bottom-2 z-30 sm:inset-x-0 sm:bottom-0 ${overlayCls} motion-safe:delay-100`}
            onClick={(e) => e.stopPropagation()}
          >
            <span className="vx-product-action-blink pointer-events-auto mx-auto block w-full max-w-[18rem] rounded-[12px] border border-[#F0F0F0] bg-white px-3 py-2.5 text-center text-xs font-semibold text-[#111111] shadow-[0_10px_28px_rgba(255,79,160,0.15)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#FFD6E8] hover:bg-gradient-to-r hover:from-[#FF3E6C] hover:to-[#FF3E6C] hover:text-white hover:shadow-[0_12px_32px_rgba(255,79,160,0.35)] sm:mb-3 sm:rounded-[14px] sm:px-5 sm:py-2.5 sm:text-sm">
              Select options
            </span>
          </Link>
        </>
      ) : null}
    </div>
  );

  const info = (
    <div
      className={
        variant === "list"
          ? "flex min-w-0 flex-1 flex-col justify-center py-2 text-left sm:py-4"
          : "flex flex-col items-center px-1 pt-4 text-center"
      }
    >
      <Link
        href={productHref}
        className={variant === "list" ? "block" : "block w-full"}
        onClick={preventMobileLinkNav}
      >
        <h3
          className={`font-[family-name:var(--font-display)] font-medium leading-snug tracking-tight text-[#111111] line-clamp-2 transition group-hover/card:text-[#FF3E6C] ${
            variant === "list" ? "text-lg sm:text-xl" : "text-base sm:text-lg"
          }`}
        >
          {product.name}
        </h3>
        <p
          className={`mt-2 font-[family-name:var(--font-ui)] tabular-nums font-semibold text-[#666666] ${
            variant === "list" ? "text-base sm:text-[1.0625rem]" : "text-sm sm:text-[0.9375rem]"
          }`}
        >
          {formatRsInr(product.price)}
        </p>
      </Link>
      {variant === "list" ? (
        <>
          <p className="mt-3 line-clamp-2 font-[family-name:var(--font-ui)] text-sm text-[#171717]/50">
            Shapes &amp; sizes on the product page.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href={productHref}
              className="inline-flex items-center justify-center rounded-[14px] border border-[#F0F0F0] bg-gradient-to-r from-[#FF3E6C] to-[#FF3E6C] px-7 py-2.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(255,79,160,0.28)] transition hover:brightness-105"
            >
              Select options
            </Link>
            <motion.button
              type="button"
              onClick={toggleWishlist}
              disabled={wishLoading}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition ${
                wishSaved
                  ? "border-[#FF3E6C] bg-[#FFF3F8] text-[#FF3E6C]"
                  : "border-[#F0F0F0] bg-white text-[#111111] hover:bg-[#FFF3F8] hover:text-[#FF3E6C]"
              }`}
              aria-label={wishSaved ? "Saved to wishlist" : "Add to wishlist"}
              title="Wishlist"
              whileTap={reduce ? undefined : { scale: 0.92 }}
              animate={wishAnim}
              transition={{ duration: 0.38, ease: LUX_EASE_OUT }}
            >
              <HeartOutline
                className={`shrink-0 transition ${wishSaved ? "fill-[#FF3E6C] text-[#FF3E6C]" : ""}`}
              />
            </motion.button>
            <button
              type="button"
              onClick={quickView}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F0F0F0] bg-white text-[#111111] shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition hover:bg-[#FFF3F8] hover:text-[#FF3E6C]"
              aria-label="Quick view"
              title="Quick view"
            >
              <EyeIcon />
            </button>
          </div>
        </>
      ) : null}
    </div>
  );

  const hoverClass =
    variant !== "list" && !reduce && !disableHoverMotion ? "vx-product-card-hover" : "";

  return (
    <div className={`${variant === "list" ? "w-full" : ""} ${hoverClass}`.trim() || undefined}>
      <div
        ref={cardRef}
        className={
          variant === "list"
            ? "group/card flex flex-col gap-5 p-0 sm:flex-row sm:items-center sm:gap-8"
            : "group/card flex flex-col"
        }
        data-revealed={actionsRevealed ? "true" : "false"}
        data-alt-visible={showAltImage ? "true" : "false"}
        onPointerEnter={() => variant !== "list" && !touchUi && setRevealed(true)}
        onPointerLeave={(e) => {
          if (variant !== "list" && e.pointerType === "mouse") setRevealed(false);
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchRef.current.moved = true;
          setRevealed(false);
        }}
      >
        {variant === "list" ? (
          <>
            <div className="w-full sm:w-auto">{media}</div>
            {info}
          </>
        ) : (
          <>
            {media}
            {info}
          </>
        )}
      </div>
    </div>
  );
}
