"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useState, useCallback, useMemo } from "react";
import { computeCheckoutPricing } from "@/lib/checkout-pricing";
import { CheckoutPricingBreakdown } from "@/components/checkout/CheckoutPricingBreakdown";
import { useCart } from "@/context/cart-context";
import { formatInr } from "@/lib/format";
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

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { items, clear } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState(session?.user?.email ?? "");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [country, setCountry] = useState("India");
  const [rzReady, setRzReady] = useState(false);
  const paymentMethod = "prepaid" as const;

  const pricing = useMemo(
    () =>
      computeCheckoutPricing(
        items.map((i) => ({ price: i.price, quantity: i.quantity })),
        paymentMethod
      ),
    [items, paymentMethod]
  );

  const pay = useCallback(async () => {
    setError(null);
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    const finalEmail = session?.user?.email ?? email.trim();
    if (!finalEmail) {
      setError("Please enter your email or sign in.");
      return;
    }
    if (!fullName.trim() || !phone.trim() || !addressLine1.trim() || !city.trim() || !state.trim() || !pincode.trim()) {
      setError("Please complete all shipping fields.");
      return;
    }

    if (typeof window !== "undefined" && !window.Razorpay && !rzReady) {
      setError("Payment is still loading. Wait a moment and try again.");
      return;
    }
    if (typeof window !== "undefined" && !window.Razorpay) {
      setError("Could not load Razorpay. Check your connection.");
      return;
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
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            addressLine1: addressLine1.trim(),
            addressLine2: addressLine2.trim() || undefined,
            city: city.trim(),
            state: state.trim(),
            pincode: pincode.trim(),
            country: country.trim() || "India",
          },
        }),
      });

      const initData = (await initRes.json()) as Record<string, unknown>;
      if (!initRes.ok) {
        const rate = messageFromApiJson(initRes.status, initData as { error?: unknown });
        if (rate) {
          setError(rate);
          setLoading(false);
          return;
        }
        setError(
          typeof initData.error === "string"
            ? initData.error
            : "Could not start checkout."
        );
        setLoading(false);
        return;
      }

      const orderId = initData.orderId as string;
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
            body: JSON.stringify({
              ...response,
              orderId,
            }),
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
        modal: {
          ondismiss: () => setLoading(false),
        },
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
  }, [
    items,
    session?.user?.email,
    email,
    fullName,
    phone,
    addressLine1,
    addressLine2,
    city,
    state,
    pincode,
    country,
    router,
    clear,
    rzReady,
    paymentMethod,
  ]);

  if (status === "loading") {
    return (
      <div className={`${vxPageShell} flex items-center justify-center`}>
        <p className="text-[#3f3558]/70">Loading...</p>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRzReady(true)}
      />
      <div className={`${vxPageShell} py-12`}>
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {items.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm">
              <p className="text-[#3f3558]/75">Nothing to checkout.</p>
              <Button href="/shop" className="mt-6">
                Browse shop
              </Button>
            </div>
          ) : (
            <>
              <div className="mt-8 space-y-4 rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
                <h2 className="font-semibold text-[#3f3558]">Order summary</h2>
                <ul className="divide-y divide-black/10">
                  {items.map((i) => (
                    <li
                      key={i.productId}
                      className="flex justify-between py-3 text-sm text-[#3f3558]/85"
                    >
                      <span>
                        {i.name} × {i.quantity}
                      </span>
                      <span>{formatInr(i.price * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 rounded-2xl bg-[#FFF3F8] px-4 py-3 text-xs text-[#3f3558]/80">
                  <p className="font-semibold text-[#3f3558]">Offers applied at checkout</p>
                  <ul className="mt-2 list-inside list-disc space-y-1">
                    <li>Buy 1 — 40% off your 2nd set (when you buy 2 or more)</li>
                    <li>₹100 off on prepaid orders (UPI / card via Razorpay)</li>
                  </ul>
                </div>
                <div className="mt-4 border-t border-black/10 pt-4">
                  <CheckoutPricingBreakdown pricing={pricing} paymentMethod={paymentMethod} />
                </div>
              </div>

              <div className="mt-6 space-y-4 rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
                <h2 className="font-semibold text-[#3f3558]">Contact</h2>
                {!session?.user?.email ? (
                  <label className="block text-sm">
                    <span className="text-[#3f3558]/70">Email</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-[#3f3558]"
                    />
                  </label>
                ) : (
                  <p className="text-sm text-[#3f3558]/75">
                    Signed in as {session.user.email}
                  </p>
                )}
              </div>

              <div className="mt-6 space-y-4 rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
                <h2 className="font-semibold text-[#3f3558]">Shipping</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm sm:col-span-2">
                    <span className="text-[#3f3558]/70">Full name</span>
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-[#3f3558]"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-[#3f3558]/70">Phone</span>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-[#3f3558]"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-[#3f3558]/70">PIN code</span>
                    <input
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-[#3f3558]"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="text-[#3f3558]/70">Address line 1</span>
                    <input
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-[#3f3558]"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="text-[#3f3558]/70">Address line 2</span>
                    <input
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-[#3f3558]"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-[#3f3558]/70">City</span>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-[#3f3558]"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-[#3f3558]/70">State</span>
                    <input
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-[#3f3558]"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="text-[#3f3558]/70">Country</span>
                    <input
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-[#3f3558]"
                    />
                  </label>
                </div>
              </div>

              {error ? (
                <p className="mt-4 text-sm text-red-600">{error}</p>
              ) : null}

              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  type="button"
                  disabled={loading}
                  onClick={pay}
                  className="rounded-xl bg-[#FF3E6C] px-8 py-3 text-sm font-semibold text-white shadow-md shadow-pink-500/20 transition hover:brightness-105 active:brightness-95 disabled:opacity-50"
                >
                  {loading ? "Processing..." : `Pay ${formatInr(pricing.total)}`}
                </button>
                <Button href="/cart" variant="secondary">
                  Back to cart
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
