"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCart } from "@/context/cart-context";
import { useRequireLogin } from "@/lib/use-require-login";
import { useActionFeedback } from "@/lib/use-action-feedback";
import { MagneticButton } from "@/components/ui/MagneticButton";

const ease = [0.22, 1, 0.36, 1] as const;

export function AddToCartButton({
  product,
  disabled,
  onAdded,
  fullWidth = false,
}: {
  product: {
    _id: string;
    slug: string;
    name: string;
    price: number;
    image: string;
    nailShape?: string;
    nailSize?: string;
  };
  disabled?: boolean;
  onAdded?: () => void;
  /** Full-width bar (quick view, mobile PDP). */
  fullWidth?: boolean;
}) {
  const { addItem } = useCart();
  const { requireLogin } = useRequireLogin();
  const reduce = useReducedMotion();
  const { status, setSuccess } = useActionFeedback(1200);
  const added = status === "success";

  const btnClass = fullWidth
    ? "vx-btn-luxury relative w-full overflow-hidden rounded-full bg-[#FF3E6C] px-6 py-3.5 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-[0_8px_22px_rgba(255,62,108,0.28)] transition hover:brightness-105 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-45"
    : "vx-btn-luxury relative w-full overflow-hidden rounded-xl bg-[#FF3E6C] px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-pink-500/20 transition hover:brightness-105 active:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto";

  return (
    <MagneticButton
      strength={0.35}
      fullWidth={fullWidth}
      className={fullWidth ? "" : "w-full sm:w-auto"}
    >
      <motion.button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!requireLogin()) return;
          addItem({
            productId: product._id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1,
            nailShape: product.nailShape,
            nailSize: product.nailSize,
          });
          setSuccess();
          onAdded?.();
        }}
        className={btnClass}
        animate={
          reduce || disabled
            ? undefined
            : added
              ? {
                  scale: [1, 0.94, 1.06, 1],
                  boxShadow: [
                    "0 8px 22px rgba(255,62,108,0.28)",
                    "0 12px 32px rgba(255,62,108,0.45)",
                    "0 10px 28px rgba(255,62,108,0.35)",
                    "0 8px 22px rgba(255,62,108,0.28)",
                  ],
                }
              : { scale: 1 }
        }
        transition={{ duration: 0.42, ease }}
        whileTap={reduce || disabled ? undefined : { scale: 0.97 }}
      >
        {added && !reduce ? (
          <motion.span
            className="pointer-events-none absolute inset-0 bg-white/20"
            initial={{ opacity: 0.5, scale: 0.85 }}
            animate={{ opacity: 0, scale: 1.35 }}
            transition={{ duration: 0.55, ease }}
            aria-hidden
          />
        ) : null}
        <AnimatePresence mode="wait" initial={false}>
          {added ? (
            <motion.span
              key="added"
              className="relative z-[1] inline-flex items-center justify-center gap-1.5"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease }}
            >
              <span aria-hidden>✓</span>
              Added
            </motion.span>
          ) : (
            <motion.span
              key="add"
              className="relative z-[1]"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.18, ease }}
            >
              Add to Cart
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </MagneticButton>
  );
}
