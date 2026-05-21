"use client";

import { useCart } from "@/context/cart-context";
import { useRequireLogin } from "@/lib/use-require-login";
import { MagneticButton } from "@/components/ui/MagneticButton";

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

  const btnClass = fullWidth
    ? "vx-btn-luxury w-full rounded-full bg-[#FF3E6C] px-6 py-3.5 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-[0_8px_22px_rgba(255,62,108,0.28)] transition hover:brightness-105 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-45"
    : "vx-btn-luxury w-full rounded-xl bg-[#FF3E6C] px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-pink-500/20 transition hover:brightness-105 active:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto";

  return (
    <MagneticButton
      strength={0.35}
      fullWidth={fullWidth}
      className={fullWidth ? "" : "w-full sm:w-auto"}
    >
      <button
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
          onAdded?.();
        }}
        className={btnClass}
      >
        Add to Cart
      </button>
    </MagneticButton>
  );
}
