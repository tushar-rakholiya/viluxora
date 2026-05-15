"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/cart-context";
import { getCartLineKey } from "@/lib/cart-line-key";
import { formatInr } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { vxPageShell } from "@/lib/storefront-classes";
import { computeCheckoutPricing } from "@/lib/checkout-pricing";
import { CheckoutPricingBreakdown } from "@/components/checkout/CheckoutPricingBreakdown";

const NOTE_STORAGE_KEY = "viluxora:cart:note";

export default function CartPage() {
  const { items, setQuantity, removeItem } = useCart();
  const pricing = useMemo(
    () =>
      computeCheckoutPricing(
        items.map((i) => ({ price: i.price, quantity: i.quantity })),
        "prepaid"
      ),
    [items]
  );
  const [noteDraft, setNoteDraft] = useState("");
  const [noteDirty, setNoteDirty] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(NOTE_STORAGE_KEY);
      if (raw) setNoteDraft(raw);
    } catch {
      // ignore
    }
  }, []);

  const lineTotals = useMemo(
    () =>
      items.map((line) => ({
        key: getCartLineKey(line),
        total: line.price * line.quantity,
      })),
    [items]
  );

  return (
    <div className={`${vxPageShell} py-12`}>
      <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-5">
        <nav aria-label="Breadcrumb" className="relative z-10 flex justify-center pt-5 sm:pt-6">
          <ol className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#111111]">
            <li>
              <Link
                href="/"
                className="transition hover:text-[#FF3E6C] hover:underline underline-offset-4"
              >
                Home
              </Link>
            </li>
            <li className="flex items-center gap-x-2">
              <span aria-hidden className="text-[#111111]/35">
                ›
              </span>
              <Link
                href="/cart"
                className="transition hover:text-[#FF3E6C] hover:underline underline-offset-4"
              >
                Shopping Cart
              </Link>
            </li>
          </ol>
        </nav>
        <div className="relative z-10 pb-4 pt-0">
          <h1 className="mt-8 text-left text-4xl tracking-tight text-[#111111] sm:text-5xl font-[family-name:var(--font-display)] font-semibold">
            Shopping Cart
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-black/10 bg-white p-10 text-center shadow-sm">
            <p className="text-[#3f3558]/75">Your cart is empty.</p>
            <div className="mt-6 flex justify-center gap-4">
              <Button href="/shop">Shop now</Button>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
            <div className="overflow-hidden">
              <div className="hidden grid-cols-[1fr_160px_160px_160px] gap-6 border-b border-black/10 px-6 py-5 text-xs font-semibold uppercase tracking-widest text-[#3f3558]/65 md:grid">
                <div>Product</div>
                <div className="text-center">Price</div>
                <div className="text-center">Quantity</div>
                <div className="text-right">Total</div>
              </div>

              <div className="divide-y divide-black/10">
                {items.map((line) => {
                  const img = line.image;
                  const remote = img.startsWith("http");
                  const lk = getCartLineKey(line);
                  const lineTotal = lineTotals.find((x) => x.key === lk)?.total ?? line.price * line.quantity;

                  return (
                    <div
                      key={lk}
                      className="grid gap-4 px-5 py-6 md:grid-cols-[1fr_160px_160px_160px] md:items-center md:gap-6 md:px-6"
                    >
                      <div className="flex items-start gap-4">
                        <Link
                          href={`/product/${line.slug}`}
                          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#f3effc]"
                        >
                          <Image src={img} alt={line.name} fill className="object-cover" unoptimized={remote} />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={`/product/${line.slug}`}
                            className="block font-[family-name:var(--font-display)] text-base font-semibold text-[#3f3558] hover:text-[#FF3E6C]"
                          >
                            {line.name}
                          </Link>
                          {line.nailShape || line.nailSize ? (
                            <p className="mt-1 text-xs text-[#3f3558]/55">
                              {[line.nailShape, line.nailSize].filter(Boolean).join(" · ")}
                            </p>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => removeItem(lk)}
                            className="mt-1 text-xs text-[#3f3558]/50 hover:text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:block md:text-center">
                        <span className="text-xs text-[#3f3558]/55 md:hidden">Price</span>
                        <span className="text-sm text-[#3f3558]">{formatInr(line.price)}</span>
                      </div>

                      <div className="flex items-center justify-between md:justify-center">
                        <span className="text-xs text-[#3f3558]/55 md:hidden">Quantity</span>
                        <div className="inline-flex items-center overflow-hidden rounded-full border border-black/10 bg-white/60 backdrop-blur">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            className="px-4 py-2 text-lg text-[#3f3558]/80 transition hover:bg-black/5"
                            onClick={() => setQuantity(lk, line.quantity - 1)}
                          >
                            −
                          </button>
                          <span className="w-10 text-center text-sm font-medium text-[#3f3558]">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            className="px-4 py-2 text-lg text-[#3f3558]/80 transition hover:bg-black/5"
                            onClick={() => setQuantity(lk, line.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:block md:text-right">
                        <span className="text-xs text-[#3f3558]/55 md:hidden">Total</span>
                        <span className="text-sm font-semibold text-[#3f3558]">{formatInr(lineTotal)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <aside>
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setNoteOpen((v) => !v)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FF3E6C] px-6 py-3 text-sm font-medium text-white shadow-lg shadow-pink-500/20"
                  aria-expanded={noteOpen}
                >
                  <span aria-hidden>✎</span>
                  Note
                </button>
              </div>

              {noteOpen ? (
                <div className="mt-5">
                <div className="flex items-center gap-3 text-[#3f3558]">
                  <span aria-hidden className="text-lg">✎</span>
                  <p className="text-lg font-semibold">Add note for seller</p>
                </div>
                <textarea
                  value={noteDraft}
                  onChange={(e) => {
                    setNoteDraft(e.target.value);
                    setNoteDirty(true);
                  }}
                  rows={6}
                  placeholder="Special instructions for seller"
                  className="mt-4 w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 text-sm text-[#3f3558] outline-none backdrop-blur focus:ring-2 focus:ring-[#FF3E6C]/30"
                />

                <div className="mt-5 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    className="w-full rounded-full border border-black/20 bg-white/70 px-6 py-3 text-sm text-[#2B2B2B] backdrop-blur transition hover:bg-white"
                    onClick={() => {
                      try {
                        const raw = localStorage.getItem(NOTE_STORAGE_KEY) ?? "";
                        setNoteDraft(raw);
                      } catch {
                        setNoteDraft("");
                      }
                      setNoteDirty(false);
                      setNoteOpen(false);
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="w-full rounded-full bg-[#FF3E6C] px-6 py-3 text-sm font-medium text-white shadow-lg shadow-pink-500/20 transition hover:brightness-105 disabled:opacity-50"
                    disabled={!noteDirty}
                    onClick={() => {
                      try {
                        localStorage.setItem(NOTE_STORAGE_KEY, noteDraft);
                      } catch {
                        // ignore
                      }
                      setNoteDirty(false);
                      setNoteOpen(false);
                    }}
                  >
                    Save
                  </button>
                </div>
                </div>
              ) : null}

              <div className="mt-8 rounded-2xl border border-[#FFD6E8]/80 bg-[#FFF9FC] p-4">
                <CheckoutPricingBreakdown pricing={pricing} paymentMethod="prepaid" compact />
              </div>

              <div className="mt-6">
                <Button href="/checkout" className="w-full rounded-full py-4 text-base">
                  Buy now
                </Button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
