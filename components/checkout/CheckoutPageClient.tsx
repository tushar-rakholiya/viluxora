"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useState, useCallback, useMemo, useEffect } from "react";
import {
  computeCheckoutPricingPair,
  PREPAID_ONLINE_DISCOUNT_INR,
  COD_SURCHARGE_INR,
  type PaymentMethod,
} from "@/lib/checkout-pricing";
import { useCart } from "@/context/cart-context";
import { formatRsInr } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { vxPageShell } from "@/lib/storefront-classes";
import { messageFromApiJson } from "@/lib/client-api-error";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function PricePair({
  strike,
  amount,
  emphasize = "amount",
}: {
  strike: number;
  amount: number;
  emphasize?: "strike" | "amount";
}) {
  return (
    <span className="flex shrink-0 flex-col items-end leading-tight">
      <span
        className={`text-xs tabular-nums ${emphasize === "strike" ? "font-semibold text-[#3f3558]" : "text-[#3f3558]/45 line-through"}`}
      >
        {formatRsInr(strike)}
      </span>
      <span
        className={`text-sm font-semibold tabular-nums ${emphasize === "amount" ? "text-[#3f3558]" : "text-[#3f3558]/55"}`}
      >
        {formatRsInr(amount)}
      </span>
    </span>
  );
}

function Chevron({ open }: { open?: boolean }) {
  return (
    <svg
      className={`h-5 w-5 shrink-0 text-[#3f3558]/45 transition ${open ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckoutPageClient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { items, clear } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upiOpen, setUpiOpen] = useState(true);
  const [accountOpen, setAccountOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [country, setCountry] = useState("India");
  const [rzReady, setRzReady] = useState(false);

  const lines = useMemo(
    () => items.map((i) => ({ price: i.price, quantity: i.quantity })),
    [items]
  );
  const { prepaid, cod } = useMemo(() => computeCheckoutPricingPair(lines), [lines]);

  const addressReady =
    fullName.trim() &&
    phone.trim() &&
    addressLine1.trim() &&
    city.trim() &&
    state.trim() &&
    pincode.trim();

  const validateForm = useCallback(() => {
    if (items.length === 0) {
      setError("Your cart is empty.");
      return false;
    }
    const finalEmail = session?.user?.email ?? email.trim();
    if (!finalEmail) {
      setError("Please enter your email or sign in.");
      return false;
    }
    if (!addressReady) {
      setError("Please complete all delivery fields.");
      return false;
    }
    return true;
  }, [items.length, session?.user?.email, email, addressReady]);

  const shippingPayload = useCallback(
    () => ({
      fullName: fullName.trim(),
      phone: phone.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim() || undefined,
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      country: country.trim() || "India",
    }),
    [fullName, phone, addressLine1, addressLine2, city, state, pincode, country]
  );

  const placeOrder = useCallback(
    async (paymentMethod: PaymentMethod) => {
      setError(null);
      if (!validateForm()) return;

      const finalEmail = session?.user?.email ?? email.trim();

      if (paymentMethod === "prepaid") {
        if (typeof window !== "undefined" && !window.Razorpay && !rzReady) {
          setError("Payment is still loading. Wait a moment and try again.");
          return;
        }
        if (typeof window !== "undefined" && !window.Razorpay) {
          setError("Could not load Razorpay. Check your connection.");
          return;
        }
      }

      setLoading(true);
      try {
        const initRes = await fetch("/api/checkout/init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: finalEmail,
            items: items.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
              nailShape: i.nailShape,
              nailSize: i.nailSize,
            })),
            paymentMethod,
            shippingAddress: shippingPayload(),
          }),
        });

        const initData = (await initRes.json()) as Record<string, unknown>;
        if (!initRes.ok) {
          const rate = messageFromApiJson(initRes.status, initData as { error?: unknown });
          setError(
            rate ??
              (typeof initData.error === "string" ? initData.error : "Could not start checkout.")
          );
          setLoading(false);
          return;
        }

        const orderId = initData.orderId as string;

        if (paymentMethod === "cod") {
          clear();
          router.push(
            `/order-success?orderId=${encodeURIComponent(orderId)}&cod=1`
          );
          return;
        }

        const razorpayOrderId = initData.razorpayOrderId as string;
        const amount = initData.amount as number;
        const keyId = initData.keyId as string;

        const options = {
          key: keyId,
          amount,
          currency: "INR",
          name: "Vi.Luxora",
          description: "Order payment",
          order_id: razorpayOrderId,
          handler: async (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...response, orderId }),
            });
            const verifyData = (await verifyRes.json()) as { ok?: boolean; error?: unknown };
            if (!verifyRes.ok || !verifyData.ok) {
              const rate = messageFromApiJson(verifyRes.status, verifyData);
              setError(
                rate ??
                  (typeof verifyData.error === "string"
                    ? verifyData.error
                    : "Payment verification failed. Contact support with your payment ID.")
              );
              setLoading(false);
              return;
            }
            clear();
            router.push(`/order-success?orderId=${encodeURIComponent(orderId)}`);
          },
          modal: { ondismiss: () => setLoading(false) },
          prefill: {
            email: finalEmail,
            contact: phone.trim(),
            name: fullName.trim(),
          },
          theme: { color: "#FF3E6C" },
        };

        const rz = new window.Razorpay(options);
        rz.open();
        setLoading(false);
      } catch (e) {
        console.error(e);
        setError("Something went wrong. Try again.");
        setLoading(false);
      }
    },
    [
      validateForm,
      session?.user?.email,
      email,
      items,
      shippingPayload,
      router,
      clear,
      rzReady,
      phone,
      fullName,
    ]
  );

  const sessionEmail = session?.user?.email ?? "";

  useEffect(() => {
    if (sessionEmail && !email) setEmail(sessionEmail);
  }, [sessionEmail, email]);

  if (status === "loading") {
    return (
      <div className={`${vxPageShell} flex min-h-[50vh] items-center justify-center`}>
        <p className="text-[#3f3558]/70">Loading...</p>
      </div>
    );
  }

  const divider = "border-t border-dashed border-black/10";

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRzReady(true)}
      />
      <div className={`${vxPageShell} min-h-screen pb-12`}>
        <div className="mx-auto max-w-lg px-3 pt-4 sm:px-4">
          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-[#3f3558] shadow-sm"
              aria-label="Back to cart"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <div className="flex-1 text-center">
              <p className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-wide text-[#FF3E6C]">
                Vi.Luxora
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#3f3558]/55">
                Let your nails do the sparkling
              </p>
            </div>
            <div className="h-10 w-10" aria-hidden />
          </div>

          <p className="mt-4 rounded-xl bg-[#2563eb] px-4 py-2.5 text-center text-sm font-medium text-white">
            Free shipping across India
          </p>

          {items.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm">
              <p className="text-[#3f3558]/75">Nothing to checkout.</p>
              <Button href="/shop" className="mt-6">
                Browse shop
              </Button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <section className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#3f3558]">Delivery details</h2>
                  {addressReady ? (
                    <button
                      type="button"
                      className="text-sm font-medium text-[#2563eb]"
                      onClick={() => {
                        document.getElementById("checkout-shipping-form")?.scrollIntoView({
                          behavior: "smooth",
                        });
                      }}
                    >
                      Change
                    </button>
                  ) : null}
                </div>

                {addressReady ? (
                  <div className="mt-3 space-y-2 text-sm text-[#3f3558]/85">
                    <p className="font-semibold text-[#3f3558]">
                      {fullName.trim()}
                      <span className="ml-2 rounded-full bg-[#E8F4FF] px-2 py-0.5 text-[10px] font-medium text-[#2563eb]">
                        Home
                      </span>
                    </p>
                    <p className="leading-relaxed">
                      {[addressLine1, addressLine2, city, state, pincode, country]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <p className="flex items-center gap-2">
                      <span aria-hidden>📞</span>
                      {phone.trim()}
                    </p>
                    <p className="flex items-center gap-2 break-all">
                      <span aria-hidden>✉️</span>
                      {sessionEmail || email.trim()}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-[#3f3558]/60">Fill in your address below to continue.</p>
                )}

                <p className="mt-4 flex items-center gap-2 text-sm font-medium text-[#3f3558]">
                  <span aria-hidden>🚚</span>
                  Standard delivery · 5–7 business days
                </p>
                <p className="mt-1 text-sm font-medium text-emerald-700">Free shipping for you</p>
              </section>

              <section
                id="checkout-shipping-form"
                className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm sm:p-5"
              >
                <h2 className="text-base font-semibold text-[#3f3558]">Shipping & contact</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {!sessionEmail ? (
                    <label className="block text-sm sm:col-span-2">
                      <span className="text-[#3f3558]/70">Email</span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5 text-[#3f3558]"
                      />
                    </label>
                  ) : (
                    <p className="text-sm text-[#3f3558]/75 sm:col-span-2">Signed in as {sessionEmail}</p>
                  )}
                  <label className="block text-sm sm:col-span-2">
                    <span className="text-[#3f3558]/70">Full name</span>
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-[#3f3558]/70">Phone</span>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-[#3f3558]/70">PIN code</span>
                    <input
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="text-[#3f3558]/70">Address</span>
                    <input
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="text-[#3f3558]/70">Address line 2 (optional)</span>
                    <input
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-[#3f3558]/70">City</span>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-[#3f3558]/70">State</span>
                    <input
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5"
                    />
                  </label>
                </div>
              </section>

              <section className="rounded-2xl border border-black/10 bg-white shadow-sm">
                <h2 className="border-b border-black/5 px-4 py-3 text-base font-semibold text-[#3f3558] sm:px-5">
                  Pay via
                </h2>

                <div className={divider}>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => setUpiOpen((o) => !o)}
                    className="flex w-full items-center gap-3 px-4 py-4 text-left sm:px-5"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF3F8] text-lg">
                      📱
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-[#3f3558]">UPI payment</span>
                      <span className="mt-1 inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                        Save {formatRsInr(PREPAID_ONLINE_DISCOUNT_INR)} by paying online
                      </span>
                    </span>
                    <PricePair strike={cod.total} amount={prepaid.total} />
                    <Chevron open={upiOpen} />
                  </button>
                  {upiOpen ? (
                    <div className="border-t border-dashed border-black/10 px-4 pb-4 pt-2 sm:px-5">
                      <p className="text-sm text-[#3f3558]/70">
                        Pay with Google Pay, PhonePe, Paytm, or any UPI app via Razorpay.
                      </p>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => placeOrder("prepaid")}
                        className="mt-3 w-full rounded-xl bg-[#FF3E6C] py-3 text-sm font-semibold text-white shadow-md disabled:opacity-50"
                      >
                        {loading ? "Please wait…" : `Pay ${formatRsInr(prepaid.total)}`}
                      </button>
                    </div>
                  ) : null}
                </div>

                {(
                  [
                    { label: "Credit / debit card", icon: "💳" },
                    { label: "Net banking", icon: "🏦" },
                    { label: "Wallets", icon: "👛" },
                  ] as const
                ).map((row) => (
                  <button
                    key={row.label}
                    type="button"
                    disabled={loading}
                    onClick={() => placeOrder("prepaid")}
                    className={`flex w-full items-center gap-3 px-4 py-4 text-left sm:px-5 ${divider}`}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF3F8] text-lg">
                      {row.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-[#3f3558]">{row.label}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-xs text-emerald-700">
                        Save {formatRsInr(PREPAID_ONLINE_DISCOUNT_INR)}
                      </span>
                    </span>
                    <PricePair strike={cod.total} amount={prepaid.total} />
                    <span className="text-[#3f3558]/35" aria-hidden>
                      ›
                    </span>
                  </button>
                ))}

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => placeOrder("cod")}
                  className={`flex w-full items-center gap-3 px-4 py-4 text-left sm:px-5 ${divider}`}
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF3F8] text-lg">
                    💵
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-[#3f3558]">Cash on delivery</span>
                    <span className="mt-0.5 block text-xs text-[#3f3558]/55">
                      +{formatRsInr(COD_SURCHARGE_INR)} COD fee · no ₹{PREPAID_ONLINE_DISCOUNT_INR} online discount
                    </span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-[#3f3558]">
                    {formatRsInr(cod.total)}
                  </span>
                  <span className="text-[#3f3558]/35" aria-hidden>
                    ›
                  </span>
                </button>
              </section>

              <section className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm sm:p-5">
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  className="flex w-full items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 font-medium text-[#3f3558]">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF3F8]">👤</span>
                    Account
                  </span>
                  <Chevron open={accountOpen} />
                </button>
                {accountOpen ? (
                  <div className="mt-3 border-t border-black/10 pt-3 text-sm text-[#3f3558]/75">
                    {session ? (
                      <p>
                        Signed in as <strong>{session.user?.email}</strong>.{" "}
                        <Link href="/profile" className="text-[#FF3E6C] underline">
                          View orders
                        </Link>
                      </p>
                    ) : (
                      <p>
                        <Link href="/login?callbackUrl=/checkout" className="text-[#FF3E6C] underline">
                          Sign in
                        </Link>{" "}
                        to save your details for next time.
                      </p>
                    )}
                  </div>
                ) : null}
              </section>

              {error ? <p className="text-center text-sm text-red-600">{error}</p> : null}

              <p className="text-center text-xs text-[#3f3558]/50">
                Buy 2+ sets: 40% off the lower-priced item. Online pay saves ₹{PREPAID_ONLINE_DISCOUNT_INR}.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
