"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { formatInr } from "@/lib/format";
import { vxPageShell } from "@/lib/storefront-classes";
import { ShiprocketTrackPanel } from "@/components/track/ShiprocketTrackPanel";
import { OrderStatusTimeline } from "@/components/profile/OrderStatusTimeline";
import type { TrackOrderSuccess } from "@/lib/track-order-api";

type AwbResult = {
  ok: true;
  mode: "awb";
  awb: string;
  trackingUrl?: string;
  shiprocket?: TrackOrderSuccess["shiprocket"];
};

type TrackResult = TrackOrderSuccess | AwbResult;

const inputClass =
  "mt-1.5 w-full border-0 border-b border-[#3f3558]/20 bg-transparent px-0 py-2.5 text-[#111111] placeholder:text-[#3f3558]/35 focus:border-[#FF3E6C] focus:outline-none focus:ring-0";

const fadeIn = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0, 0, 0.2, 1] as const } },
};

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(
      new Date(iso)
    );
  } catch {
    return iso;
  }
}

function StatusPill({ label, tone }: { label: string; tone: "paid" | "pending" | "ship" }) {
  const styles =
    tone === "paid"
      ? "bg-emerald-50 text-emerald-900"
      : tone === "ship"
        ? "bg-[#FFF3F8] text-[#A82F60]"
        : "bg-[#f5f2fa] text-[#5b5470]";
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles}`}>
      {label}
    </span>
  );
}

function OrderTrackResult({ data }: { data: TrackOrderSuccess }) {
  const { order, shiprocket } = data;
  const paid = order.paymentStatus === "Paid";

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeIn}
      className="mt-14 space-y-10 border-t border-[#3f3558]/10 pt-12"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6aa0]">
            Order ID
          </p>
          <p className="mt-2 font-mono text-lg font-semibold tabular-nums text-[#3f3558]">
            {order.orderNumber ?? order.id}
          </p>
          {order.orderNumber ? (
            <p className="mt-1 text-xs text-[#5b5470]/65">Digits-only order number for Shiprocket tracking</p>
          ) : null}
          <p className="mt-1 text-sm text-[#3f3558]/65">Placed {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusPill label={order.paymentStatus} tone={paid ? "paid" : "pending"} />
          <StatusPill label={order.orderStatus} tone="ship" />
        </div>
      </div>

      <OrderStatusTimeline paymentStatus={order.paymentStatus} orderStatus={order.orderStatus} />

      <div className="grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="text-sm font-semibold text-[#3f3558]">Items</h2>
          <ul className="mt-4 divide-y divide-[#3f3558]/8">
            {order.items.map((item, i) => (
              <li key={i} className="flex justify-between gap-4 py-3 text-sm">
                <span className="text-[#3f3558]">
                  {item.name} <span className="text-[#9a92b0]">× {item.quantity}</span>
                </span>
                <span className="shrink-0 font-medium text-[#3f3558]">
                  {formatInr(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-right text-base font-semibold text-[#3f3558]">
            Total {formatInr(order.totalAmount)}
          </p>
        </section>

        <section>
          <h2 className="text-sm font-semibold text-[#3f3558]">Shipping</h2>
          <dl className="mt-4 space-y-3 text-sm text-[#3f3558]/85">
            {order.shipping?.fullName ? (
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#9a92b0]">
                  Deliver to
                </dt>
                <dd className="mt-0.5">{order.shipping.fullName}</dd>
              </div>
            ) : null}
            {order.shiprocketOrderId ? (
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#9a92b0]">
                  Shiprocket order
                </dt>
                <dd className="mt-0.5 font-mono text-xs">{order.shiprocketOrderId}</dd>
              </div>
            ) : null}
          </dl>
        </section>
      </div>

      {order.awb ? (
        <section className="border-t border-[#3f3558]/8 pt-10">
          <div className="mt-2">
            <ShiprocketTrackPanel
              awb={order.awb}
              shiprocket={shiprocket}
              trackingUrl={order.trackingUrl}
              orderMeta={{
                orderNumber: order.orderNumber,
                placedAt: formatDate(order.createdAt),
                destinationCity: order.shipping?.city,
                pincode: order.shipping?.pincode,
                state: order.shipping?.state,
              }}
              fallbackStatus={
                order.orderStatus === "Shipped"
                  ? "Shipped — pickup generated"
                  : order.orderStatus === "Delivered"
                    ? "Delivered"
                    : undefined
              }
            />
          </div>
        </section>
      ) : (
        <p className="text-sm text-[#3f3558]/60">
          AWB will appear here once your parcel is booked. Check your email after admin ships your order.
        </p>
      )}
    </motion.div>
  );
}

function AwbTrackResult({ data }: { data: AwbResult }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeIn}
      className="mt-14 border-t border-[#3f3558]/10 pt-12"
    >
      <ShiprocketTrackPanel
        awb={data.awb}
        shiprocket={data.shiprocket}
        trackingUrl={data.trackingUrl}
      />
    </motion.div>
  );
}

export function TrackOrderClient() {
  const reduce = useReducedMotion();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const signedIn = Boolean(session?.user);
  const accountEmail = session?.user?.email?.trim() ?? "";
  const accountName = session?.user?.name?.trim() ?? "";
  const accountId = session?.user?.id?.trim() ?? "";

  const [mode, setMode] = useState<"order" | "awb">("order");
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [awb, setAwb] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<TrackResult | null>(null);
  const autoTrackedRef = useRef(false);

  const runTrack = useCallback(
    async (trackMode: "order" | "awb", trackValue: string, trackEmail?: string) => {
      setErr(null);
      setResult(null);
      setLoading(true);
      try {
        const body: { mode: string; value: string; email?: string } = {
          mode: trackMode,
          value: trackValue.trim(),
        };
        if (trackMode === "order" && trackEmail) {
          body.email = trackEmail.toLowerCase();
        }
        const res = await fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = (await res.json()) as TrackResult & { error?: string };
        if (!res.ok) {
          setErr(typeof data.error === "string" ? data.error : "Could not find tracking details.");
          return;
        }
        setResult(data);
      } catch {
        setErr("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const id = searchParams.get("orderId")?.trim();
    const awbParam = searchParams.get("awb")?.trim();
    if (id) {
      setMode("order");
      setOrderId(id);
    }
    if (awbParam) {
      setMode("awb");
      setAwb(awbParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (autoTrackedRef.current) return;
    const id = searchParams.get("orderId")?.trim();
    const awbParam = searchParams.get("awb")?.trim();
    const trackEmail = (email.trim() || accountEmail).toLowerCase();

    if (id && (signedIn || trackEmail)) {
      autoTrackedRef.current = true;
      void runTrack("order", id, trackEmail || undefined);
      return;
    }
    if (awbParam) {
      autoTrackedRef.current = true;
      void runTrack("awb", awbParam);
    }
  }, [searchParams, signedIn, accountEmail, email, runTrack]);

  useEffect(() => {
    if (accountEmail && !email) {
      setEmail(accountEmail);
    }
  }, [accountEmail, email]);

  const submit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trackEmail = (email.trim() || accountEmail).toLowerCase();
      if (mode === "order") {
        await runTrack("order", orderId, trackEmail || undefined);
      } else {
        await runTrack("awb", awb);
      }
    },
    [mode, orderId, awb, email, accountEmail, runTrack],
  );

  return (
    <div className={`${vxPageShell} py-14 sm:py-20`} data-skip-auto-reveal>
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.header
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0, 0, 0.2, 1] }}
        >
          <p className="vx-roboto-semibold text-xs uppercase tracking-[0.22em] text-[#7c6aa0]">
            Track order
          </p>
          <h1 className="vx-roboto-semibold mt-3 text-3xl text-[#3f3558] sm:text-4xl">
            Where is my Vi.Luxora order?
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#3f3558]/75">
            Use the <strong>order ID</strong> and <strong>email</strong> from your Vi.Luxora
            confirmation email. Live courier scans come from Shiprocket when your AWB is ready.
          </p>
          {signedIn ? (
            <div className="mt-4 rounded-xl border border-[#3f3558]/10 bg-white/50 px-4 py-3 text-sm text-[#3f3558]/85">
              <p className="font-semibold text-[#3f3558]">Signed in as</p>
              {accountName ? (
                <p className="mt-1">
                  <span className="text-[#7c6aa0]">Name: </span>
                  {accountName}
                </p>
              ) : null}
              {accountEmail ? (
                <p className="mt-1 break-all">
                  <span className="text-[#7c6aa0]">Email: </span>
                  <span className="font-medium text-[#3f3558]">{accountEmail}</span>
                </p>
              ) : null}
              {accountId ? (
                <p className="mt-1 break-all font-mono text-xs text-[#5b5470]/90">
                  <span className="font-sans text-[#7c6aa0]">Account ID: </span>
                  {accountId}
                </p>
              ) : null}
              <p className="mt-2">
                <Link href="/profile" className="font-semibold text-[#FF3E6C] hover:underline">
                  View all your orders
                </Link>
              </p>
            </div>
          ) : null}
        </motion.header>

        <motion.form
          onSubmit={submit}
          className="mt-12 max-w-xl"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0, 0, 0.2, 1] }}
        >
          <div className="flex gap-8 text-sm font-medium text-[#3f3558]">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="track-mode"
                checked={mode === "order"}
                onChange={() => {
                  setMode("order");
                  setResult(null);
                  setErr(null);
                }}
              />
              Order ID
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="track-mode"
                checked={mode === "awb"}
                onChange={() => {
                  setMode("awb");
                  setResult(null);
                  setErr(null);
                }}
              />
              AWB only
            </label>
          </div>

          {mode === "order" ? (
            <>
              <label className="mt-8 block text-xs font-semibold uppercase tracking-wider text-[#7c6aa0]">
                Order ID
                <input
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="From your Vi.Luxora email"
                  required
                  className={inputClass}
                />
              </label>
              <label className="mt-6 block text-xs font-semibold uppercase tracking-wider text-[#7c6aa0]">
                Email {signedIn ? "(if not your account order)" : "used at checkout"}
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required={!signedIn}
                  autoComplete="email"
                  className={inputClass}
                />
              </label>
            </>
          ) : (
            <label className="mt-8 block text-xs font-semibold uppercase tracking-wider text-[#7c6aa0]">
              AWB number
              <input
                value={awb}
                onChange={(e) => setAwb(e.target.value)}
                placeholder="Courier AWB from email"
                required
                className={inputClass}
              />
            </label>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-10 w-full rounded-full bg-[#FF3E6C] py-3.5 text-sm font-semibold text-white shadow-md shadow-pink-500/20 transition hover:brightness-105 disabled:opacity-50 sm:w-auto sm:px-12"
          >
            {loading ? "Fetching updates..." : "Track shipment"}
          </button>
        </motion.form>

        <AnimatePresence mode="wait">
          {err ? (
            <motion.p
              key="err"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 text-sm text-red-600"
            >
              {err}
            </motion.p>
          ) : null}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {result && "order" in result ? (
            <OrderTrackResult key="order" data={result} />
          ) : null}
          {result && "mode" in result && result.mode === "awb" ? (
            <AwbTrackResult key="awb" data={result} />
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
