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

type PayOption = "upi" | "card" | "netbanking" | "wallet" | "cod";

const PAY_OPTIONS: { id: PayOption; label: string; icon: string; online: boolean }[] = [
  { id: "upi", label: "UPI payment", icon: "📱", online: true },
  { id: "card", label: "Credit / debit card", icon: "💳", online: true },
  { id: "netbanking", label: "Net banking", icon: "🏦", online: true },
  { id: "wallet", label: "Wallets", icon: "👛", online: true },
  { id: "cod", label: "Cash on delivery", icon: "💵", online: false },
];

function PricePair({ strike, amount }: { strike: number; amount: number }) {
  return (
    <span className="flex shrink-0 flex-col items-end leading-tight">
      <span className="text-xs tabular-nums text-[#3f3558]/45 line-through">{formatRsInr(strike)}</span>
      <span className="text-sm font-semibold tabular-nums text-[#3f3558]">{formatRsInr(amount)}</span>
    </span>
  );
}

function CodConfirmModal({
  open,
  onCancel,
  onConfirm,
  loading,
  codTotal,
  prepaidTotal,
}: {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  loading: boolean;
  codTotal: number;
  prepaidTotal: number;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cod-dialog-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-[#3f3558]/25 backdrop-blur-[6px]"
        aria-label="Close"
        onClick={onCancel}
      />
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#FF3E6C]/20 bg-white/95 shadow-2xl shadow-[#FF3E6C]/15 backdrop-blur-xl">
        <div className="bg-gradient-to-br from-[#FFF3F8] via-white to-[#F5EEFC] px-5 pb-5 pt-6">
          <h2 id="cod-dialog-title" className="text-lg font-semibold text-[#3f3558]">
            Confirm cash on delivery?
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-[#3f3558]/85">
            <li className="flex gap-2 rounded-xl border border-[#FF3E6C]/15 bg-white/80 px-3 py-2.5">
              <span className="text-[#FF3E6C]" aria-hidden>
                +
              </span>
              <span>
                You pay an extra <strong>{formatRsInr(COD_SURCHARGE_INR)}</strong> COD handling fee.
              </span>
            </li>
            <li className="flex gap-2 rounded-xl border border-[#FF3E6C]/15 bg-white/80 px-3 py-2.5">
              <span className="text-[#FF3E6C]" aria-hidden>
                −
              </span>
              <span>
                You miss <strong>{formatRsInr(PREPAID_ONLINE_DISCOUNT_INR)}</strong> off by not paying online
                (online total would be {formatRsInr(prepaidTotal)}).
              </span>
            </li>
          </ul>
          <p className="mt-4 text-sm font-medium text-[#3f3558]">
            COD total: <span className="text-[#FF3E6C]">{formatRsInr(codTotal)}</span>
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="flex-1 rounded-xl border border-[#FF3E6C]/25 bg-white py-3 text-sm font-semibold text-[#3f3558] transition hover:bg-[#FFF3F8] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className="flex-1 rounded-xl bg-[#FF3E6C] py-3 text-sm font-semibold text-white shadow-md shadow-[#FF3E6C]/25 transition hover:brightness-105 disabled:opacity-50"
            >
              {loading ? "Placing order…" : "Yes, continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CheckoutPageClient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { items, clear } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPay, setSelectedPay] = useState<PayOption | null>("upi");
  const [codConfirmOpen, setCodConfirmOpen] = useState(false);
  const [addressEditing, setAddressEditing] = useState(true);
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

  const sessionEmail = session?.user?.email ?? "";

  useEffect(() => {
    if (sessionEmail && !email) setEmail(sessionEmail);
  }, [sessionEmail, email]);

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
      setError("Please complete your delivery address.");
      setAddressEditing(true);
      return false;
    }
    if (!selectedPay) {
      setError("Please select a payment method.");
      return false;
    }
    return true;
  }, [items.length, session?.user?.email, email, addressReady, selectedPay]);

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
          setCodConfirmOpen(false);
          clear();
          router.push(`/order-success?orderId=${encodeURIComponent(orderId)}&cod=1`);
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

  const handlePayClick = useCallback(() => {
    setError(null);
    if (!validateForm()) return;
    if (selectedPay === "cod") {
      setCodConfirmOpen(true);
      return;
    }
    void placeOrder("prepaid");
  }, [validateForm, selectedPay, placeOrder]);

  const payLabel = useMemo(() => {
    if (!selectedPay) return "Select payment method";
    if (selectedPay === "cod") return `Place COD order · ${formatRsInr(cod.total)}`;
    const opt = PAY_OPTIONS.find((o) => o.id === selectedPay);
    return `Pay ${formatRsInr(prepaid.total)}${opt ? ` · ${opt.label}` : ""}`;
  }, [selectedPay, prepaid.total, cod.total]);

  const addressSelectValue = addressEditing ? "edit" : "home";

  const handleAddressSelect = (value: string) => {
    if (value === "edit") {
      setAddressEditing(true);
      requestAnimationFrame(() => {
        document.getElementById("checkout-shipping-form")?.scrollIntoView({ behavior: "smooth" });
      });
    } else {
      setAddressEditing(false);
    }
  };

  if (status === "loading") {
    return (
      <div className={`${vxPageShell} flex min-h-[50vh] items-center justify-center`}>
        <p className="text-[#3f3558]/70">Loading...</p>
      </div>
    );
  }

  const divider = "border-t border-dashed border-[#FF3E6C]/12";
  const rowSelected = "bg-[#FFF3F8] ring-2 ring-inset ring-[#FF3E6C]/35";
  const rowBase =
    "flex w-full items-center gap-3 px-4 py-4 text-left transition sm:px-5";

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRzReady(true)}
      />
      <CodConfirmModal
        open={codConfirmOpen}
        loading={loading}
        codTotal={cod.total}
        prepaidTotal={prepaid.total}
        onCancel={() => setCodConfirmOpen(false)}
        onConfirm={() => void placeOrder("cod")}
      />

      <div className={`${vxPageShell} min-h-screen pb-28`}>
        <header className="sticky top-0 z-20 border-b border-[#FF3E6C]/10 bg-[#FDF8FB]/90 px-3 py-3 backdrop-blur-md sm:px-4">
          <div className="mx-auto flex max-w-lg items-center gap-2">
            <Link
              href="/cart"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#FF3E6C]/20 bg-white text-[#3f3558] shadow-sm shadow-[#FF3E6C]/10 transition hover:bg-[#FFF3F8]"
              aria-label="Back to cart"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <div className="min-w-0 flex-1 text-center">
              <p className="truncate font-[family-name:var(--font-display)] text-lg font-semibold text-[#FF3E6C] sm:text-xl">
                Vi.Luxora
              </p>
              <p className="truncate text-[9px] uppercase tracking-[0.18em] text-[#3f3558]/50 sm:text-[10px]">
                Let your nails do the sparkling
              </p>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-lg px-3 pt-4 sm:px-4">
          <p className="rounded-xl bg-gradient-to-r from-[#FF3E6C] to-[#ff6b8f] px-4 py-2.5 text-center text-sm font-medium text-white shadow-md shadow-[#FF3E6C]/20">
            Free shipping across India
          </p>

          {items.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-[#FF3E6C]/10 bg-white/90 p-8 text-center shadow-sm backdrop-blur-sm">
              <p className="text-[#3f3558]/75">Nothing to checkout.</p>
              <Button href="/shop" className="mt-6">
                Browse shop
              </Button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <section className="rounded-2xl border border-[#FF3E6C]/10 bg-white/95 p-4 shadow-sm shadow-[#FF3E6C]/5 backdrop-blur-sm sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#3f3558]">Delivery details</h2>
                  {addressReady ? (
                    <label className="flex items-center gap-2 text-sm">
                      <span className="sr-only">Address</span>
                      <select
                        value={addressSelectValue}
                        onChange={(e) => handleAddressSelect(e.target.value)}
                        className="rounded-lg border border-[#FF3E6C]/20 bg-[#FFF3F8] px-3 py-1.5 text-sm font-medium text-[#FF3E6C] focus:outline-none focus:ring-2 focus:ring-[#FF3E6C]/30"
                      >
                        <option value="home">Home · {fullName.trim() || "Selected"}</option>
                        <option value="edit">Change address</option>
                      </select>
                    </label>
                  ) : null}
                </div>

                {addressReady && !addressEditing ? (
                  <div className="mt-3 space-y-2 text-sm text-[#3f3558]/85">
                    <p className="font-semibold text-[#3f3558]">
                      {fullName.trim()}
                      <span className="ml-2 rounded-full bg-[#FFF3F8] px-2 py-0.5 text-[10px] font-medium text-[#FF3E6C] ring-1 ring-[#FF3E6C]/20">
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
                  <p className="mt-2 text-sm text-[#3f3558]/60">
                    {addressReady
                      ? "Update your details below, then choose Home in the menu above."
                      : "Fill in your address below to continue."}
                  </p>
                )}

                <p className="mt-4 flex items-center gap-2 text-sm font-medium text-[#3f3558]">
                  <span aria-hidden>🚚</span>
                  Standard delivery · 5–7 business days
                </p>
                <p className="mt-1 text-sm font-medium text-emerald-700">Free shipping for you</p>
              </section>

              {(addressEditing || !addressReady) && (
                <section
                  id="checkout-shipping-form"
                  className="rounded-2xl border border-[#FF3E6C]/10 bg-white/95 p-4 shadow-sm backdrop-blur-sm sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-[#3f3558]">Shipping & contact</h2>
                    {addressReady ? (
                      <button
                        type="button"
                        onClick={() => setAddressEditing(false)}
                        className="rounded-lg bg-[#FF3E6C] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Save address
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {!sessionEmail ? (
                      <label className="block text-sm sm:col-span-2">
                        <span className="text-[#3f3558]/70">Email</span>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#FF3E6C]/15 bg-white px-3 py-2.5 text-[#3f3558] focus:border-[#FF3E6C]/40"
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
                        className="mt-1 w-full rounded-xl border border-[#FF3E6C]/15 px-3 py-2.5"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="text-[#3f3558]/70">Phone</span>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#FF3E6C]/15 px-3 py-2.5"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="text-[#3f3558]/70">PIN code</span>
                      <input
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#FF3E6C]/15 px-3 py-2.5"
                      />
                    </label>
                    <label className="block text-sm sm:col-span-2">
                      <span className="text-[#3f3558]/70">Address</span>
                      <input
                        value={addressLine1}
                        onChange={(e) => setAddressLine1(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#FF3E6C]/15 px-3 py-2.5"
                      />
                    </label>
                    <label className="block text-sm sm:col-span-2">
                      <span className="text-[#3f3558]/70">Address line 2 (optional)</span>
                      <input
                        value={addressLine2}
                        onChange={(e) => setAddressLine2(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#FF3E6C]/15 px-3 py-2.5"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="text-[#3f3558]/70">City</span>
                      <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#FF3E6C]/15 px-3 py-2.5"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="text-[#3f3558]/70">State</span>
                      <input
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#FF3E6C]/15 px-3 py-2.5"
                      />
                    </label>
                  </div>
                </section>
              )}

              <section className="overflow-hidden rounded-2xl border border-[#FF3E6C]/10 bg-white/95 shadow-sm shadow-[#FF3E6C]/5 backdrop-blur-sm">
                <h2 className="border-b border-[#FF3E6C]/8 bg-[#FFF3F8]/50 px-4 py-3 text-base font-semibold text-[#3f3558] sm:px-5">
                  Pay via
                </h2>
                <p className="px-4 py-2 text-xs text-[#3f3558]/55 sm:px-5">
                  Tap a method, then use Pay below.
                </p>

                {PAY_OPTIONS.map((opt, idx) => {
                  const selected = selectedPay === opt.id;
                  const isCod = opt.id === "cod";
                  return (
                    <div key={opt.id} className={idx > 0 ? divider : ""}>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => {
                          setSelectedPay(opt.id);
                          setError(null);
                        }}
                        className={`${rowBase} ${selected ? rowSelected : "hover:bg-[#FFF3F8]/60"}`}
                        aria-pressed={selected}
                      >
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-lg text-lg ${
                            selected ? "bg-[#FF3E6C]/15 ring-1 ring-[#FF3E6C]/25" : "bg-[#FFF3F8]"
                          }`}
                        >
                          {opt.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="font-medium text-[#3f3558]">{opt.label}</span>
                            {selected ? (
                              <span className="rounded-full bg-[#FF3E6C] px-2 py-0.5 text-[10px] font-semibold text-white">
                                Selected
                              </span>
                            ) : null}
                          </span>
                          {opt.online ? (
                            <span className="mt-1 inline-flex items-center gap-1 rounded-md border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                              Save {formatRsInr(PREPAID_ONLINE_DISCOUNT_INR)} online
                            </span>
                          ) : (
                            <span className="mt-0.5 block text-xs text-[#3f3558]/55">
                              +{formatRsInr(COD_SURCHARGE_INR)} fee · no ₹{PREPAID_ONLINE_DISCOUNT_INR} online off
                            </span>
                          )}
                        </span>
                        {opt.online ? (
                          <PricePair strike={cod.total} amount={prepaid.total} />
                        ) : (
                          <span className="text-sm font-semibold tabular-nums text-[#3f3558]">
                            {formatRsInr(cod.total)}
                          </span>
                        )}
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            selected
                              ? "border-[#FF3E6C] bg-[#FF3E6C] text-white"
                              : "border-[#3f3558]/20 bg-white"
                          }`}
                          aria-hidden
                        >
                          {selected ? (
                            <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M2 6l3 3 5-6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          ) : null}
                        </span>
                      </button>
                      {selected && opt.id === "upi" ? (
                        <div className="border-t border-dashed border-[#FF3E6C]/12 bg-[#FFF3F8]/40 px-4 pb-3 pt-2 sm:px-5">
                          <p className="text-sm text-[#3f3558]/70">
                            Pay with Google Pay, PhonePe, Paytm, or any UPI app via Razorpay.
                          </p>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </section>

              <section className="rounded-2xl border border-[#FF3E6C]/10 bg-white/95 p-4 shadow-sm backdrop-blur-sm sm:p-5">
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  className="flex w-full items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 font-medium text-[#3f3558]">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF3F8] ring-1 ring-[#FF3E6C]/15">
                      👤
                    </span>
                    Account
                  </span>
                  <svg
                    className={`h-5 w-5 text-[#3f3558]/45 transition ${accountOpen ? "rotate-180" : ""}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {accountOpen ? (
                  <div className="mt-3 border-t border-[#FF3E6C]/10 pt-3 text-sm text-[#3f3558]/75">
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

              {error ? (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-center text-sm text-red-600">{error}</p>
              ) : null}
            </div>
          )}
        </div>

        {items.length > 0 ? (
          <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#FF3E6C]/15 bg-[#FDF8FB]/92 px-3 py-3 backdrop-blur-lg sm:px-4">
            <div className="mx-auto flex max-w-lg flex-col gap-2">
              {selectedPay ? (
                <p className="text-center text-xs text-[#3f3558]/60">
                  {selectedPay === "cod"
                    ? `COD total ${formatRsInr(cod.total)}`
                    : `You save ${formatRsInr(PREPAID_ONLINE_DISCOUNT_INR)} vs COD`}
                </p>
              ) : null}
              <button
                type="button"
                disabled={loading || !selectedPay}
                onClick={handlePayClick}
                className="w-full rounded-xl bg-[#FF3E6C] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#FF3E6C]/30 transition hover:brightness-105 disabled:opacity-50"
              >
                {loading ? "Please wait…" : payLabel}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
