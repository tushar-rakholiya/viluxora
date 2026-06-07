"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useActionFeedback } from "@/lib/use-action-feedback";
import { useRequireLogin } from "@/lib/use-require-login";
import { useCart } from "@/context/cart-context";
import type { ClientProduct } from "@/lib/serialize";
import { formatRsInr } from "@/lib/format";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { enabledVariantOptions, productShapeOptions, productSizeOptions } from "@/lib/nail-variants";
import { defaultNailSelections } from "@/lib/product-default-variants";
import { ProductReviews, type ReviewDto } from "@/components/shop/ProductReviews";
import type { ProductCardProduct } from "@/components/shop/ProductCard";
import { RelatedProductsStrip } from "@/components/shop/RelatedProductsStrip";
import { WHATSAPP_HREF } from "@/lib/site";
import { VILUXORA_RECENT_VIEW_STORAGE_KEY } from "@/lib/viluxora-shop-memory";

type RecentSnap = { slug: string; _id: string; name: string; price: number; image: string };

/** Six trust-row icons in `public/product/pdp-highlight/` — replace PNGs in-place to update artwork. */
const PDP_BADGE = {
  cod: "/product/pdp-highlight/cod.png",
  reusable: "/product/pdp-highlight/reusable.png",
  prepaid: "/product/pdp-highlight/prepaid.png",
  easyReplacement: "/product/pdp-highlight/easy-replacement.png",
  freeDelivery: "/product/pdp-highlight/free-delivery.png",
  salonQuality: "/product/pdp-highlight/salon-quality.png",
} as const;

const PDP_ADD_TO_CART_SRC = "/product/pdp-highlight/add-to-cart.png" as const;

const PDP_PREPAID_BADGE_LINE = "ON PREPAID ORDER 100₹ OFF" as const;

/**
 * Products often have `prepaidOfferText` stuck at legacy "100OFF"; map that to the full badge line.
 * Any other non-empty custom copy is shown as saved.
 */
function prepaidHighlightLabel(stored: string | null | undefined): string {
  const t = stored?.trim() ?? "";
  if (!t) return PDP_PREPAID_BADGE_LINE;
  const key = t.replace(/\s+/g, "").toLowerCase().replace(/₹/g, "");
  if (key === "100off") return PDP_PREPAID_BADGE_LINE;
  return t;
}

/** No blend mode here: `mix-blend-screen` on a white page makes black/matte areas composite to white → invisible icons. */
function PdpBadgeIcon({ src }: { src: string }) {
  return (
    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center sm:h-10 sm:w-10" aria-hidden>
      <Image
        src={src}
        alt=""
        width={44}
        height={44}
        className="h-full w-full object-contain object-left"
        sizes="40px"
      />
    </span>
  );
}

function PdpAddToCartGlyph() {
  return (
    <span className="relative flex h-[18px] w-[18px] shrink-0 items-center justify-center" aria-hidden>
      <Image
        src={PDP_ADD_TO_CART_SRC}
        alt=""
        width={22}
        height={22}
        className="h-full w-full object-contain mix-blend-screen brightness-110"
      />
    </span>
  );
}

function RecentlyViewedTracker({ product: p }: { product: ClientProduct }) {
  useEffect(() => {
    try {
      const img = p.images[0] ?? "";
      const snap: RecentSnap = {
        slug: p.slug,
        _id: String(p._id),
        name: p.name,
        price: p.price,
        image: img,
      };
      const raw = localStorage.getItem(VILUXORA_RECENT_VIEW_STORAGE_KEY);
      const prev = raw ? (JSON.parse(raw) as RecentSnap[]) : [];
      const merged = [snap, ...prev.filter((x) => x.slug !== p.slug)].slice(0, 10);
      localStorage.setItem(VILUXORA_RECENT_VIEW_STORAGE_KEY, JSON.stringify(merged));
      window.dispatchEvent(new Event("viluxora-recent-viewed"));
    } catch {
      /* ignore */
    }
  }, [p.slug, p.name, p.price, p.images, p._id]);
  return null;
}

type ProductHighlights = {
  cod: boolean;
  reusableChip: boolean;
  prepaidLine: boolean;
  easyReplace: boolean;
  freeDelivery: boolean;
  salonQuality: boolean;
};

function readHighlights(product: ClientProduct): ProductHighlights {
  type P = ClientProduct & {
    highlightCod?: boolean;
    highlightReusableChip?: boolean;
    highlightPrepaidLine?: boolean;
    highlightEasyReplace?: boolean;
    highlightFreeDelivery?: boolean;
    highlightSalonQuality?: boolean;
  };
  const p = product as P;
  return {
    cod: p.highlightCod !== false,
    reusableChip: p.highlightReusableChip !== false,
    prepaidLine: p.highlightPrepaidLine !== false,
    easyReplace: p.highlightEasyReplace !== false,
    freeDelivery: p.highlightFreeDelivery !== false,
    salonQuality: p.highlightSalonQuality !== false,
  };
}

export function ProductDetailClient({
  product,
  relatedCards,
  initialReviews,
}: {
  product: ClientProduct;
  relatedCards: ProductCardProduct[];
  initialReviews: ReviewDto[];
}) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { addItem } = useCart();
  const { requireLogin } = useRequireLogin();
  const { status: cartFeedbackStatus, setSuccess: flashCartAdded } = useActionFeedback(1200);
  const cartAdded = cartFeedbackStatus === "success";
  const ease = [0.22, 1, 0.36, 1] as const;
  const defaults = useMemo(() => defaultNailSelections(product), [product]);

  const shapeOpts = useMemo(
    () => productShapeOptions(product.extraShapes ?? [], product.excludedShapeSlugs ?? []),
    [product.extraShapes, product.excludedShapeSlugs],
  );
  const sizeOpts = useMemo(
    () => productSizeOptions(product.extraSizes ?? [], product.excludedSizeSlugs ?? []),
    [product.extraSizes, product.excludedSizeSlugs],
  );

  const [shape, setShape] = useState(defaults.nailShape ?? shapeOpts[0]?.slug ?? "");
  const [size, setSize] = useState(defaults.nailSize ?? sizeOpts[0]?.slug ?? "");
  const [qty, setQty] = useState(1);

  const shapeRows = useMemo(
    () => enabledVariantOptions(shapeOpts, product.enabledShapes ?? []),
    [shapeOpts, product.enabledShapes],
  );

  const sizeRows = useMemo(
    () => enabledVariantOptions(sizeOpts, product.enabledSizes ?? []),
    [sizeOpts, product.enabledSizes],
  );

  useEffect(() => {
    if (shapeRows.length === 0) return;
    if (!shapeRows.some((s) => s.slug === shape)) {
      setShape(shapeRows[0]!.slug);
    }
  }, [shapeRows, shape]);

  useEffect(() => {
    if (sizeRows.length === 0) return;
    if (!sizeRows.some((s) => s.slug === size)) {
      setSize(sizeRows[0]!.slug);
    }
  }, [sizeRows, size]);

  const hl = useMemo(() => readHighlights(product), [product]);

  const mainImg = product.images[0] ?? "";

  const canAdd = useMemo(() => {
    const shOk = shapeRows.length === 0 || shapeRows.some((s) => s.slug === shape);
    const szOk = sizeRows.length === 0 || sizeRows.some((s) => s.slug === size);
    return shOk && szOk && qty >= 1 && !!mainImg;
  }, [shapeRows, sizeRows, shape, size, qty, mainImg]);

  const addLineToCart = useCallback(() => {
    if (!canAdd) return;
    if (!requireLogin(`/product/${product.slug}`)) return;
    addItem({
      productId: String(product._id),
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: mainImg,
      quantity: qty,
      nailShape: shape || undefined,
      nailSize: size || undefined,
    });
  }, [addItem, canAdd, product, mainImg, qty, shape, size, requireLogin]);

  const handleAddToCart = useCallback(() => {
    addLineToCart();
    flashCartAdded();
  }, [addLineToCart, flashCartAdded]);

  const handleBuyNow = useCallback(() => {
    addLineToCart();
    flashCartAdded();
    if (requireLogin("/checkout")) router.push("/checkout");
  }, [addLineToCart, flashCartAdded, router, requireLogin]);

  const prepaidBadgeShort = prepaidHighlightLabel(product.prepaidOfferText);

  const longLasting =
    (product as ClientProduct & { longLastingContent?: string }).longLastingContent?.trim() ||
    product.faqContent?.trim() ||
    "With proper prep, many customers enjoy up to two weeks of wear depending on lifestyle.";

  const reusableAccordion =
    (product as ClientProduct & { reusableAccordionContent?: string }).reusableAccordionContent?.trim() ||
    "Premium Vi.Luxora press-ons are designed to be reused when removed carefully and stored on the sizing card.";

  const whatsappSizeHref = `${WHATSAPP_HREF}?text=${encodeURIComponent(
    `Hi Vi.Luxora — I'd like size help for "${product.name}".`
  )}`;

  type HighlightTile = {
    key: string;
    show: boolean;
    iconSrc: string;
    label: string;
    /** `allCaps` for shouty ribbons; prepaid default uses title-weight like other rows. */
    labelStyle: "title" | "allCaps";
  };
  const highlightLeftCol: HighlightTile[] = [
    { key: "cod", show: hl.cod, iconSrc: PDP_BADGE.cod, label: "COD Available", labelStyle: "title" },
    { key: "reusable", show: hl.reusableChip, iconSrc: PDP_BADGE.reusable, label: "Reusable", labelStyle: "title" },
    {
      key: "prepaid",
      show: hl.prepaidLine,
      iconSrc: PDP_BADGE.prepaid,
      label: prepaidBadgeShort,
      labelStyle: "allCaps",
    },
  ];
  const highlightRightCol: HighlightTile[] = [
    {
      key: "easyReplace",
      show: hl.easyReplace,
      iconSrc: PDP_BADGE.easyReplacement,
      label: "Easy Replacement",
      labelStyle: "title",
    },
    {
      key: "freeDelivery",
      show: hl.freeDelivery,
      iconSrc: PDP_BADGE.freeDelivery,
      label: "Free Delivery",
      labelStyle: "title",
    },
    {
      key: "salon",
      show: hl.salonQuality,
      iconSrc: PDP_BADGE.salonQuality,
      label: "Salon Quality",
      labelStyle: "title",
    },
  ];
  const leftShown = highlightLeftCol.filter((x) => x.show);
  const rightShown = highlightRightCol.filter((x) => x.show);
  const highlightTiles: HighlightTile[] = [];
  for (let i = 0, n = Math.max(leftShown.length, rightShown.length); i < n; i++) {
    if (leftShown[i]) highlightTiles.push(leftShown[i]);
    if (rightShown[i]) highlightTiles.push(rightShown[i]);
  }

  const chipCls = (active: boolean) =>
    [
      "rounded-xl border px-3 py-2 text-sm font-medium transition duration-300",
      active
        ? "border-[#FF3E6C] bg-[#FF3E6C] text-white shadow-[0_8px_24px_rgba(255,62,108,0.25)]"
        : "border-[#FF3E6C]/45 bg-white text-[#111111] hover:border-[#FF3E6C]",
    ].join(" ");

  const sizeChipCls = (active: boolean) => `${chipCls(active)} min-w-[2.75rem] text-center`;

  return (
    <>
      <RecentlyViewedTracker product={product} />

      <div className="mx-auto w-full max-w-[min(100%,1180px)] bg-white px-3 pb-6 sm:px-4 lg:px-4 lg:pb-8">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(300px,400px)] lg:gap-6 lg:items-start">
          <div className="w-full min-w-0 lg:sticky lg:top-24 lg:self-start">
            <ProductGallery images={product.images} name={product.name} className="w-full rounded-none bg-white lg:rounded-2xl" />
          </div>

          <div className="mt-6 lg:mt-0">
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-3 font-[family-name:var(--font-ui)] text-xl tabular-nums font-semibold text-[#111111]">
              {formatRsInr(product.price)}
            </p>

            <p className="mt-4">
              <a
                href={whatsappSizeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-[#FF3E6C] underline decoration-[#FF3E6C]/55 underline-offset-4 transition hover:text-[#e63560]"
              >
                Ask About Size
              </a>
            </p>

            {shapeRows.length > 0 ? (
              <div className="mt-8">
                <p className="text-sm font-semibold text-[#111111]">
                  Nail Shape :{" "}
                  <span className="text-[#FF3E6C]">
                    {shapeRows.find((s) => s.slug === shape)?.label ?? shape}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {shapeRows.map((o) => (
                    <button
                      key={o.slug}
                      type="button"
                      onClick={() => setShape(o.slug)}
                      className={chipCls(o.slug === shape)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {sizeRows.length > 0 ? (
              <div className="mt-6">
                <p className="text-sm font-semibold text-[#111111]">
                  Nail Size :{" "}
                  <span className="text-[#FF3E6C]">
                    {sizeRows.find((s) => s.slug === size)?.label ?? size}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {sizeRows.map((o) => (
                    <button
                      key={o.slug}
                      type="button"
                      onClick={() => setSize(o.slug)}
                      className={sizeChipCls(o.slug === size)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {highlightTiles.length > 0 ? (
              <div className="mt-8 bg-white">
                <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:gap-x-10 sm:gap-y-5 md:gap-x-14">
                  {highlightTiles.map((t) => (
                    <div key={t.key} className="flex min-h-[2.5rem] min-w-0 items-center gap-3 sm:gap-3.5">
                      <PdpBadgeIcon src={t.iconSrc} />
                      <span
                        className={
                          t.labelStyle === "allCaps"
                            ? "font-[family-name:var(--font-roboto)] text-[11px] font-bold uppercase leading-snug tracking-[0.04em] text-[#111111] sm:text-[13px]"
                            : "font-[family-name:var(--font-roboto)] text-[11px] font-semibold leading-snug tracking-normal text-[#111111] sm:text-[13px]"
                        }
                      >
                        {t.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-8 flex flex-col gap-3">
              <label className="text-sm font-semibold text-[#111111]" htmlFor="qty-pdp">
                Quantity
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
                <div className="inline-flex h-11 min-w-[7.75rem] items-center justify-center self-start rounded-full border-2 border-[#FF3E6C]/45 bg-white px-1">
                  <button
                    type="button"
                    className="rounded-full px-3 py-2 text-lg leading-none text-[#111111] transition hover:bg-[#FFF3F8]"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase"
                  >
                    +
                  </button>
                  <span
                    id="qty-pdp"
                    className="min-w-[2.25rem] text-center font-[family-name:var(--font-ui)] text-base font-semibold tabular-nums text-[#111111]"
                    aria-live="polite"
                  >
                    {qty}
                  </span>
                  <button
                    type="button"
                    className="rounded-full px-3 py-2 text-lg leading-none text-[#111111] transition hover:bg-[#FFF3F8]"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease"
                  >
                    −
                  </button>
                </div>
                <motion.button
                  type="button"
                  disabled={!canAdd}
                  onClick={handleAddToCart}
                  className="relative inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full bg-[#FF3E6C] px-5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(255,62,108,0.28)] transition hover:brightness-105 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-45 sm:flex-1"
                  animate={
                    reduce || !canAdd
                      ? undefined
                      : cartAdded
                        ? { scale: [1, 0.94, 1.05, 1] }
                        : { scale: 1 }
                  }
                  transition={{ duration: 0.4, ease }}
                  whileTap={reduce || !canAdd ? undefined : { scale: 0.97 }}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {cartAdded ? (
                      <motion.span
                        key="added"
                        className="inline-flex items-center gap-1.5"
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2, ease }}
                      >
                        <span aria-hidden>✓</span>
                        Added
                      </motion.span>
                    ) : (
                      <motion.span
                        key="add"
                        className="inline-flex items-center gap-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <PdpAddToCartGlyph />
                        Add To Cart
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
              <motion.button
                type="button"
                disabled={!canAdd}
                onClick={handleBuyNow}
                className="relative w-full overflow-hidden rounded-full bg-[#FF3E6C] px-6 py-3.5 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-[0_8px_22px_rgba(255,62,108,0.28)] transition hover:brightness-105 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-45"
                animate={
                  reduce || !canAdd
                    ? undefined
                    : cartAdded
                      ? { scale: [1, 0.98, 1.02, 1] }
                      : { scale: 1 }
                }
                transition={{ duration: 0.4, ease }}
                whileTap={reduce || !canAdd ? undefined : { scale: 0.98 }}
              >
                BUY NOW
              </motion.button>
            </div>

            <p className="mt-4 text-center text-[11px] text-[#111111]/45 lg:text-left">
              <Link href="/cart" className="font-medium text-[#FF3E6C] hover:underline">
                View cart
              </Link>
              {" · "}
              Secure checkout
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[min(100%,1360px)] border-t border-[#eeeeee] px-3 py-8 sm:px-4 lg:px-5">
        <AccordionRow id="accordion-desc" title="Product Description" defaultOpen>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#111111]/85">
            {product.description.trim() || "Premium Vi.Luxora press-on nails — crafted for a refined finish."}
          </p>
        </AccordionRow>
        <AccordionRow title="Nail Care Instruction">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#111111]/85">
            {product.careContent?.trim() ||
              "Prep nails, apply adhesive tabs or glue as directed, press firmly, and avoid water for the first hour."}
          </p>
        </AccordionRow>
        <AccordionRow title="It Is Long Lasting">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#111111]/85">{longLasting}</p>
        </AccordionRow>
        <AccordionRow title="Reusable">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#111111]/85">{reusableAccordion}</p>
        </AccordionRow>
        <AccordionRow title="Shipping And Delivery">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#111111]/85">
            {product.shippingContent?.trim() ||
              "We dispatch most orders within 24–48 hours. Tracking is shared by email when your parcel ships."}
          </p>
        </AccordionRow>
      </div>

      <RelatedProductsStrip items={relatedCards} />

      <div className="mx-auto w-full max-w-[min(100%,1360px)] bg-white px-3 pb-14 sm:px-4 lg:px-5">
        <ProductReviews productId={String(product._id)} initialReviews={initialReviews} />
      </div>
    </>
  );
}

function AccordionRow({
  id,
  title,
  defaultOpen,
  children,
}: {
  id?: string;
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div id={id} className="border-b border-[#111111]/10">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 py-4 text-left"
      >
        <span className="font-[family-name:var(--font-ui)] text-sm font-semibold text-[#111111]">{title}</span>
        <span className="text-[#111111]/50" aria-hidden>
          {open ? "˄" : "˅"}
        </span>
      </button>
      {open ? <div className="pb-5 pt-0">{children}</div> : null}
    </div>
  );
}
