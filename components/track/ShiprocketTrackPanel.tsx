"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { TrackShiprocketPayload } from "@/lib/track-order-api";
import { shiprocketTrackingUrlFromAwb } from "@/lib/shiprocket-tracking-url";
import { shipmentStatusTone } from "@/lib/shiprocket-status-labels";

const LiveDeliveryMap = dynamic(
  () => import("@/components/track/LiveDeliveryMap").then((m) => m.LiveDeliveryMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[min(340px,55vh)] min-h-[280px] items-center justify-center rounded-2xl bg-[#eef1f6] text-sm text-[#5b5470]">
        Loading live map…
      </div>
    ),
  },
);

type OrderMeta = {
  orderNumber?: string;
  placedAt?: string;
  destinationCity?: string;
  pincode?: string;
  state?: string;
};

const toneStyles = {
  processing: {
    badge: "bg-amber-100 text-amber-900",
    glow: "from-amber-50 via-white to-[#fff8fb]",
    dot: "bg-amber-400",
    headline: "text-amber-700",
  },
  transit: {
    badge: "bg-sky-100 text-sky-900",
    glow: "from-sky-50 via-white to-[#fff8fb]",
    dot: "bg-sky-500",
    headline: "text-sky-700",
  },
  delivered: {
    badge: "bg-emerald-100 text-emerald-900",
    glow: "from-emerald-50 via-white to-[#fff8fb]",
    dot: "bg-emerald-500",
    headline: "text-emerald-700",
  },
  issue: {
    badge: "bg-red-100 text-red-900",
    glow: "from-red-50 via-white to-[#fff8fb]",
    dot: "bg-red-500",
    headline: "text-red-700",
  },
  default: {
    badge: "bg-[#FFF3F8] text-[#A82F60]",
    glow: "from-[#fff8fb] via-white to-[#faf8fc]",
    dot: "bg-[#FF3E6C]",
    headline: "text-[#FF3E6C]",
  },
} as const;

function mapsSearchUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function formatTrackDate(raw: string) {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

function LiveTimeline({
  activities,
  currentStatus,
}: {
  activities: TrackShiprocketPayload["activities"];
  currentStatus?: string;
}) {
  if (!activities.length && !currentStatus) {
    return (
      <div className="rounded-2xl border border-dashed border-[#e8e4ef] bg-[#faf8fc]/80 px-5 py-8 text-center">
        <p className="text-sm font-medium text-[#3f3558]">Tracking is active</p>
        <p className="mt-2 text-sm text-[#5b5470]/75">
          Courier scans will appear here as Shiprocket receives updates. Tap refresh to check again.
        </p>
      </div>
    );
  }

  return (
    <ol className="relative space-y-0 pl-1">
      {currentStatus ? (
        <li className="relative border-l-2 border-[#FF3E6C] pb-8 pl-6">
          <span className="absolute -left-[7px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FF3E6C] ring-4 ring-[#FF3E6C]/15" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FF3E6C]">
            Current status
          </p>
          <p className="mt-1 text-base font-semibold text-[#3f3558]">{currentStatus}</p>
        </li>
      ) : null}
      {activities.map((a, i) => (
        <li
          key={`${a.date}-${a.activity}-${i}`}
          className="relative border-l-2 border-[#ece8f4] pb-8 pl-6 last:pb-0"
        >
          <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-[#d4cfe8]" />
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#9a92b0]">
            {formatTrackDate(a.date) || "Update"}
          </p>
          <p className="mt-1 text-sm font-semibold text-[#3f3558]">{a.activity}</p>
          {a.location ? (
            <p className="mt-1 text-xs text-[#5b5470]/85">{a.location}</p>
          ) : null}
          {a.status && a.status !== a.activity ? (
            <p className="mt-0.5 text-[11px] text-[#7c6aa0]">{a.status}</p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

function DetailRow({ label, value, mono }: { label: string; value?: string; mono?: boolean }) {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#f0ecf8] py-3 last:border-0">
      <dt className="text-xs font-medium text-[#9a92b0]">{label}</dt>
      <dd className={`text-right text-sm font-semibold text-[#3f3558] ${mono ? "font-mono" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

/** Premium Vi.Luxora live tracking — powered by Shiprocket API (no iframe). */
export function ShiprocketTrackPanel({
  awb,
  shiprocket: initialShiprocket,
  trackingUrl,
  orderMeta,
  fallbackStatus,
  autoRefreshMs = 120_000,
}: {
  awb: string;
  shiprocket?: TrackShiprocketPayload;
  trackingUrl?: string;
  orderMeta?: OrderMeta;
  /** Shown when Shiprocket API has no scan yet (e.g. admin marked Shipped). */
  fallbackStatus?: string;
  autoRefreshMs?: number;
}) {
  const [shiprocket, setShiprocket] = useState(initialShiprocket);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(
    initialShiprocket ? new Date() : null,
  );

  useEffect(() => {
    setShiprocket(initialShiprocket);
    if (initialShiprocket) setLastUpdated(new Date());
  }, [initialShiprocket, awb]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "awb",
          value: awb.trim(),
          pincode: orderMeta?.pincode,
          city: orderMeta?.destinationCity,
          state: orderMeta?.state,
        }),
      });
      const data = (await res.json()) as { shiprocket?: TrackShiprocketPayload; ok?: boolean };
      if (res.ok && data.shiprocket) {
        setShiprocket(data.shiprocket);
        setLastUpdated(new Date());
      }
    } finally {
      setRefreshing(false);
    }
  }, [awb]);

  useEffect(() => {
    if (autoRefreshMs <= 0) return;
    const id = window.setInterval(() => void refresh(), autoRefreshMs);
    return () => window.clearInterval(id);
  }, [autoRefreshMs, refresh]);

  const href = trackingUrl ?? shiprocket?.trackUrl ?? shiprocketTrackingUrlFromAwb(awb);
  const status = shiprocket?.currentStatus ?? fallbackStatus ?? "Tracking active";
  const tone = shipmentStatusTone(status);
  const styles = toneStyles[tone];
  const mapQuery =
    shiprocket?.lastLocation ??
    shiprocket?.destination ??
    orderMeta?.destinationCity ??
    "India";
  const mapUrl = mapsSearchUrl(mapQuery);

  const headline =
    tone === "delivered"
      ? "Your parcel has been delivered"
      : tone === "transit"
        ? "Your order is on the move"
        : tone === "processing"
          ? "Order is being prepared for dispatch"
          : "Live shipment tracking";

  return (
    <div className="space-y-6">
      {/* Hero status card */}
      <div
        className={`overflow-hidden rounded-3xl border border-[#ece8f4] bg-gradient-to-br ${styles.glow} shadow-[0_20px_60px_-24px_rgba(63,53,88,0.25)]`}
      >
        <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${styles.badge}`}
              >
                <span className={`relative flex h-2 w-2 rounded-full ${styles.dot}`}>
                  <span
                    className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-40 ${styles.dot}`}
                  />
                </span>
                Live tracking
              </span>
              {lastUpdated ? (
                <span className="text-[11px] text-[#9a92b0]">
                  Updated {formatTrackDate(lastUpdated.toISOString())}
                </span>
              ) : null}
            </div>

            <h3 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#3f3558] sm:text-3xl">
              {headline}
            </h3>
            <p className="mt-2 text-sm text-[#5b5470]/85">
              {shiprocket?.etd
                ? `Estimated delivery: ${shiprocket.etd}`
                : "We will show an estimated delivery date once the courier confirms it."}
            </p>

            <div className="mt-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a92b0]">
                Status
              </p>
              <p className={`mt-2 text-2xl font-bold sm:text-3xl ${styles.headline}`}>{status}</p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void refresh()}
                disabled={refreshing}
                className="inline-flex items-center justify-center rounded-full bg-[#FF3E6C] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-pink-500/20 transition hover:brightness-105 disabled:opacity-60"
              >
                {refreshing ? "Refreshing…" : "Refresh tracking"}
              </button>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-[#3f3558]/15 bg-white/80 px-5 py-2.5 text-sm font-semibold text-[#3f3558] transition hover:border-[#FF3E6C]/30 hover:text-[#FF3E6C]"
              >
                Open on Shiprocket →
              </a>
            </div>
          </div>

          {/* Live map with moving courier */}
          <div className="relative min-h-[280px] border-t border-[#ece8f4] lg:border-l lg:border-t-0">
            <div className="p-4 sm:p-5">
              <LiveDeliveryMap
                route={shiprocket?.mapRoute}
                courierName={shiprocket?.courierName}
                mapsUrl={mapUrl}
                locationLabel={
                  shiprocket?.lastLocation ?? shiprocket?.destination ?? orderMeta?.destinationCity
                }
                isDelivered={tone === "delivered"}
              />
              <div className="mt-4 px-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5b5470]/70">
                  Latest location
                </p>
                <p className="mt-1 text-base font-semibold text-[#3f3558]">
                  {shiprocket?.lastLocation ?? shiprocket?.destination ?? "Awaiting courier scan"}
                </p>
                {shiprocket?.courierName ? (
                  <p className="mt-0.5 text-sm text-[#5b5470]/80">via {shiprocket.courierName}</p>
                ) : null}
                <p className="mt-2 text-[11px] leading-relaxed text-[#9a92b0]">
                  Courier moves along Shiprocket scan points on the map. Couriers do not share exact
                  GPS like food apps — the marker follows each hub update.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        {/* Order details */}
        <section className="rounded-2xl border border-[#ece8f4] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF3F8] text-lg">
              📦
            </div>
            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#3f3558]">
              Shipment details
            </h3>
          </div>
          <dl className="mt-4">
            <DetailRow label="AWB number" value={awb} mono />
            <DetailRow label="Order ID" value={orderMeta?.orderNumber} mono />
            <DetailRow label="Courier" value={shiprocket?.courierName} />
            <DetailRow label="From" value={shiprocket?.origin} />
            <DetailRow
              label="To"
              value={shiprocket?.destination ?? orderMeta?.destinationCity}
            />
            <DetailRow label="Pickup date" value={shiprocket?.pickupDate} />
            <DetailRow label="Delivered on" value={shiprocket?.deliveredDate} />
            <DetailRow label="Order placed" value={orderMeta?.placedAt} />
          </dl>
        </section>

        {/* Timeline */}
        <section className="rounded-2xl border border-[#ece8f4] bg-white p-5 shadow-sm sm:p-6">
          <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#3f3558]">
            Courier journey
          </h3>
          <p className="mt-1 text-sm text-[#5b5470]/75">
            Real-time updates from Shiprocket as your parcel moves.
          </p>
          <div className="mt-6">
            <LiveTimeline
              activities={shiprocket?.activities ?? []}
              currentStatus={shiprocket?.currentStatus}
            />
          </div>
        </section>
      </div>

      <p className="text-center text-xs text-[#9a92b0]">
        Tracking powered by Shiprocket · Vi.Luxora secure order tracking
      </p>
    </div>
  );
}
