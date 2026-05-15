"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { formatInr } from "@/lib/format";
import { vxPageShell } from "@/lib/storefront-classes";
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

function TrackingTimeline({
  activities,
  currentStatus,
}: {
  activities: NonNullable<TrackOrderSuccess["shiprocket"]>["activities"];
  currentStatus?: string;
}) {
  if (!activities.length && !currentStatus) {
    return (
      <p className="text-sm text-[#3f3558]/65">
        Courier updates will appear here once Shiprocket registers scan events.
      </p>
    );
  }

  return (
    <ul className="space-y-0">
      {currentStatus ? (
        <li className="border-l-2 border-[#FF3E6C] pl-5 pb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF3E6C]">Current</p>
          <p className="mt-1 text-sm font-medium text-[#3f3558]">{currentStatus}</p>
        </li>
      ) : null}
      {activities.map((a, i) => (
        <li
          key={`${a.date}-${i}`}
          className="relative border-l-2 border-[#e8e4ef] pl-5 pb-6 last:pb-0"
        >
          <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-[#d4cfe8]" />
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#9a92b0]">
            {a.date || "Update"}
          </p>
          <p className="mt-1 text-sm font-medium text-[#3f3558]">{a.activity}</p>
          {a.location ? <p className="mt-0.5 text-xs text-[#5b5470]/80">{a.location}</p> : null}
        </li>
      ))}
    </ul>
  );
}

function OrderTrackResult({ data }: { data: TrackOrderSuccess }) {
  const { order, shiprocket } = data;
  const paid = order.paymentStatus === "Paid";
  const trackHref =
    order.trackingUrl ??
    shiprocket?.trackUrl ??
    (order.awb ? `https://shiprocket.co/tracking/${order.awb}` : undefined);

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
              Your order
            </p>
            <p className="mt-2 break-all font-mono text-sm text-[#3f3558]">{order.id}</p>
            <p className="mt-1 text-sm text-[#3f3558]/65">Placed {formatDate(order.createdAt)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusPill label={order.paymentStatus} tone={paid ? "paid" : "pending"} />
            <StatusPill label={order.orderStatus} tone="ship" />
          </div>
        </div>

      <div className="grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="text-sm font-semibold text-[#3f3558]">Items</h2>
          <ul className="mt-4 divide-y divide-[#3f3558]/8">
            {order.items.map((item, i) => (
              <li key={i} className="flex justify-between gap-4 py-3 text-sm">
                <span className="text-[#3f3558]">
                  {item.name} <span className="text-[#9a92b0]">Ã— {item.quantity}</span>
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
            {order.shipmentId ? (
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#9a92b0]">
                  Shipment ID
                </dt>
                <dd className="mt-0.5 font-mono text-xs">{order.shipmentId}</dd>
              </div>
            ) : null}
            {order.awb ? (
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#9a92b0]">
                  AWB
                </dt>
                <dd className="mt-0.5 font-mono text-xs">{order.awb}</dd>
              </div>
            ) : null}
          </dl>
          {trackHref ? (
            <a
              href={trackHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex text-sm font-semibold text-[#FF3E6C] underline-offset-4 hover:underline"
            >
              Open live tracking on Shiprocket â†’
            </a>
          ) : (
            <p className="mt-4 text-sm text-[#3f3558]/60">
              AWB will appear here once your parcel is booked (see your confirmation email).
            </p>
          )}
        </section>
      </div>

      {shiprocket ? (
        <section className="border-t border-[#3f3558]/8 pt-10">
          <h2 className="text-sm font-semibold text-[#3f3558]">Courier journey</h2>
          {shiprocket.etd ? (
            <p className="mt-2 text-sm text-[#5b5470]/85">Estimated delivery: {shiprocket.etd}</p>
          ) : null}
          <div className="mt-6">
            <TrackingTimeline
              activities={shiprocket.activities}
              currentStatus={shiprocket.currentStatus}
            />
          </div>
        </section>
      ) : null}
    </motion.div>
  );
}

function AwbTrackResult({ data }: { data: AwbResult }) {
  const href = data.trackingUrl ?? `https://shiprocket.co/tracking/${data.awb}`;
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeIn}
      className="mt-14 space-y-8 border-t border-[#3f3558]/10 pt-12"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6aa0]">AWB</p>
        <p className="mt-2 font-mono text-lg text-[#3f3558]">{data.awb}</p>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex text-sm font-semibold text-[#FF3E6C] underline-offset-4 hover:underline"
        >
          View on Shiprocket â†’
        </a>
      </div>
      {data.shiprocket ? (
        <section>
          <h2 className="text-sm font-semibold text-[#3f3558]">Courier journey</h2>
          <div className="mt-6">
              <TrackingTimeline
                activities={data.shiprocket.activities}
                currentStatus={data.shiprocket.currentStatus}
              />
            </div>
        </section>
      ) : null}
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

  useEffect(() => {
    const id = searchParams.get("orderId")?.trim();
    if (id) {
      setMode("order");
      setOrderId(id);
    }
    const awbParam = searchParams.get("awb")?.trim();
    if (awbParam) {
      setMode("awb");
      setAwb(awbParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (accountEmail && !email) {
      setEmail(accountEmail);
    }
  }, [accountEmail, email]);

  const submit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setErr(null);
      setResult(null);
      setLoading(true);
      try {
        const value = mode === "order" ? orderId.trim() : awb.trim();
        const body: { mode: string; value: string; email?: string } = { mode, value };
        const trackEmail = (email.trim() || accountEmail).toLowerCase();
        if (mode === "order" && trackEmail) {
          body.email = trackEmail;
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
    [mode, orderId, awb, email, accountEmail]
  );

  return (
    <div className={`${vxPageShell} py-14 sm:py-20`} data-skip-auto-reveal>
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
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
