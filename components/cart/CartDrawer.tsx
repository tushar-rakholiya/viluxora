"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCart } from "@/context/cart-context";
import { getCartLineKey } from "@/lib/cart-line-key";
import { useCartUi } from "@/context/cart-ui-context";
import { formatInr } from "@/lib/format";
import { LUX_EASE_OUT } from "@/lib/motion-presets";
import { AnimatedList, AnimatedListItem } from "@/components/motion/AnimatedList";

const ease = LUX_EASE_OUT;

export function CartDrawer() {
  const { open, setOpen } = useCartUi();
  const { items, total, setQuantity, removeItem } = useCart();
  const reduce = useReducedMotion();
  const t = reduce ? 0.01 : 0.45;

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close cart"
            className="fixed inset-0 z-[60] bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: t, ease }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-drawer-title"
            className="fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col border-l border-black/10 bg-white shadow-2xl shadow-black/10 will-change-transform"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: t, ease }}
          >
            <div className="flex items-center justify-between border-b border-black/10 px-5 py-4">
              <h2
                id="cart-drawer-title"
                className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#2B2B2B]"
              >
                Shopping Cart
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-2xl leading-none text-[#2B2B2B]/60 transition hover:bg-black/5 hover:text-[#2B2B2B]"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {items.length === 0 ? (
                <p className="mt-10 text-center text-[#2B2B2B]/65">Your cart is currently empty.</p>
              ) : (
                <AnimatedList as="ul" className="space-y-4">
                  {items.map((line) => {
                    const remote = line.image.startsWith("http");
                    const lk = getCartLineKey(line);
                    return (
                      <AnimatedListItem
                        key={lk}
                        id={lk}
                        as="li"
                        className="flex gap-3 rounded-xl border border-black/10 bg-white p-3 transition hover:bg-black/[0.02]"
                      >
                        <Link
                          href={`/product/${line.slug}`}
                          onClick={() => setOpen(false)}
                          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#fdf6f7]"
                        >
                          <Image
                            src={line.image}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="80px"
                            loading="lazy"
                            unoptimized={remote}
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-[#2B2B2B] line-clamp-2">{line.name}</p>
                          {line.nailShape || line.nailSize ? (
                            <p className="text-xs text-[#2B2B2B]/55">
                              {[line.nailShape, line.nailSize].filter(Boolean).join(" · ")}
                            </p>
                          ) : null}
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm text-[#FF3E6C]">{formatInr(line.price)}</p>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              className="rounded border border-black/10 bg-white px-2 py-0.5 text-sm transition hover:bg-black/5"
                              onClick={() => setQuantity(lk, line.quantity - 1)}
                            >
                              −
                            </button>
                            <span className="text-sm">{line.quantity}</span>
                            <button
                              type="button"
                              className="rounded border border-black/10 bg-white px-2 py-0.5 text-sm transition hover:bg-black/5"
                              onClick={() => setQuantity(lk, line.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(lk)}
                          className="self-start text-xs text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </AnimatedListItem>
                    );
                  })}
                </AnimatedList>
              )}
            </div>
            {items.length > 0 ? (
              <div className="border-t border-black/10 p-4">
                <div className="flex justify-between text-sm text-[#2B2B2B]/80">
                  <span>Subtotal</span>
                  <span className="font-semibold">{formatInr(total)}</span>
                </div>
                <Link
                  href="/checkout"
                  onClick={() => setOpen(false)}
                  className="vx-btn-luxury mt-4 block w-full rounded-xl bg-[#FF3E6C] py-3 text-center text-sm font-semibold text-white shadow-md shadow-pink-500/20 transition hover:brightness-105 active:brightness-95"
                >
                  Checkout
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setOpen(false)}
                  className="mt-2 block w-full rounded-xl border border-black/10 bg-white py-2.5 text-center text-sm text-[#2B2B2B]/75 transition hover:bg-black/5"
                >
                  View full cart
                </Link>
              </div>
            ) : null}
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
