"use client";

import { useCart } from "@/context/cart-context";

export function AddToCartButton({
  product,
  disabled,
  onAdded,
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
}) {
  const { addItem } = useCart();

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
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
      className="vx-btn-luxury rounded-xl bg-[#FF3E6C] px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-500/20 transition hover:brightness-105 active:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
    >
      Add to Cart
    </button>
  );
}
