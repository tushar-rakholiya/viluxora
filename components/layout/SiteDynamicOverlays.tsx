"use client";

import dynamic from "next/dynamic";

const CartDrawer = dynamic(
  () => import("@/components/cart/CartDrawer").then((m) => ({ default: m.CartDrawer })),
  { ssr: false },
);

const ProductQuickView = dynamic(
  () => import("@/components/shop/ProductQuickView").then((m) => ({ default: m.ProductQuickView })),
  { ssr: false },
);

export function SiteDynamicOverlays() {
  return (
    <>
      <CartDrawer />
      <ProductQuickView />
    </>
  );
}
