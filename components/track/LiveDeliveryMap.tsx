"use client";

import { useEffect, useRef } from "react";
import type { TrackMapRoute } from "@/lib/track-order-api";

type Props = {
  route?: TrackMapRoute;
  courierName?: string;
  mapsUrl: string;
  locationLabel?: string;
  isDelivered?: boolean;
};

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Interactive India map with animated courier marker along Shiprocket scan route. */
export function LiveDeliveryMap({
  route,
  courierName,
  mapsUrl,
  locationLabel,
  isDelivered,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    if (!hostRef.current || !route?.polyline.length) return;

    let cancelled = false;

    (async () => {
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");

      if (cancelled || !hostRef.current) return;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }

      const map = L.map(hostRef.current, {
        zoomControl: true,
        scrollWheelZoom: false,
        attributionControl: true,
      }).setView([route.center.lat, route.center.lng], route.zoom);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      const line = route.polyline;
      L.polyline(
        line.map(([lat, lng]) => [lat, lng] as [number, number]),
        { color: "#FF3E6C", weight: 4, opacity: 0.85, dashArray: isDelivered ? undefined : "8 6" },
      ).addTo(map);

      const dest = route.points.find((p) => p.kind === "destination") ?? route.points.at(-1);
      if (dest) {
        L.circleMarker([dest.lat, dest.lng], {
          radius: 8,
          color: "#3f3558",
          fillColor: "#3f3558",
          fillOpacity: 1,
          weight: 2,
        })
          .addTo(map)
          .bindTooltip("Delivery address", { permanent: false });
      }

      const courierIcon = L.divIcon({
        className: "",
        html: `<div style="display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 4px 8px rgba(0,0,0,.25))">
          <div style="background:#FF3E6C;color:#fff;border-radius:999px;padding:6px 10px;font-size:18px;line-height:1">🛵</div>
          <div style="margin-top:2px;background:#fff;border-radius:6px;padding:2px 6px;font-size:10px;font-weight:700;color:#3f3558;white-space:nowrap">${courierName ? courierName.slice(0, 14) : "Courier"}</div>
        </div>`,
        iconSize: [48, 48],
        iconAnchor: [24, 24],
      });

      const startIdx = Math.max(0, route.currentIndex - 1);
      const start = line[startIdx] ?? line[0];
      const courierMarker = L.marker([start[0], start[1]], { icon: courierIcon, zIndexOffset: 1000 }).addTo(
        map,
      );

      map.fitBounds(
        L.latLngBounds(line.map(([lat, lng]) => [lat, lng] as [number, number])),
        { padding: [36, 36], maxZoom: 14 },
      );

      mapRef.current = map;
      markerRef.current = courierMarker;

      if (isDelivered && line.length >= 1) {
        const end = line[line.length - 1];
        courierMarker.setLatLng([end[0], end[1]]);
        return;
      }

      let seg = startIdx;
      let t = 0;
      const speed = 0.004;

      const tick = () => {
        if (cancelled || !markerRef.current) return;
        const from = line[seg];
        const to = line[Math.min(seg + 1, line.length - 1)];
        if (!from || !to) return;

        t += speed;
        if (t >= 1) {
          t = 0;
          if (seg < line.length - 2) seg += 1;
          else seg = Math.max(0, route.currentIndex - 1);
        }

        const lat = lerp(from[0], to[0], t);
        const lng = lerp(from[1], to[1], t);
        markerRef.current.setLatLng([lat, lng]);
        animRef.current = requestAnimationFrame(tick);
      };

      animRef.current = requestAnimationFrame(tick);
    })();

    return () => {
      cancelled = true;
      if (animRef.current != null) cancelAnimationFrame(animRef.current);
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [route, courierName, isDelivered]);

  if (!route?.polyline.length) {
    return (
      <div className="relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-2xl bg-[#eef1f6] p-6">
        <div
          className="absolute inset-0 opacity-90"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(63,53,88,0.06) 100%), url('https://tile.openstreetmap.org/6/42/28.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="relative">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5b5470]/70">
            Live map
          </p>
          <p className="mt-2 text-lg font-semibold text-[#3f3558]">
            {locationLabel ?? "Awaiting courier location scan"}
          </p>
          <p className="mt-2 text-sm text-[#5b5470]/80">
            Map appears when Shiprocket shares a scan location or your delivery pincode.
          </p>
        </div>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-white/95 px-4 py-2.5 text-sm font-semibold text-[#3f3558] shadow-sm ring-1 ring-[#ece8f4]"
        >
          Open in Maps
        </a>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl ring-1 ring-[#ece8f4]">
      <div ref={hostRef} className="z-0 h-[min(340px,55vh)] w-full bg-[#eef1f6]" />
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute left-3 top-3 z-[500] rounded-lg bg-white/95 px-3 py-2 text-xs font-semibold text-[#3f3558] shadow-md ring-1 ring-black/5 hover:text-[#FF3E6C]"
      >
        Open in Maps
      </a>
      <div className="absolute bottom-3 right-3 z-[500] rounded-lg bg-[#FF3E6C]/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow-md">
        Live courier route
      </div>
    </div>
  );
}
