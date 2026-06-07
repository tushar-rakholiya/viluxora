import type { ParsedShiprocketTrack } from "@/lib/parse-shiprocket-track";
import type { TrackMapRoute } from "@/lib/track-order-api";
import { coordsFromRecord, geocodeIndia, type GeoPoint } from "@/lib/geocode-india";

type ShippingHints = {
  city?: string;
  state?: string;
  pincode?: string;
};

function dist(a: GeoPoint, b: GeoPoint) {
  return Math.hypot(a.lat - b.lat, a.lng - b.lng);
}

function dedupePoints(points: GeoPoint[]): GeoPoint[] {
  const out: GeoPoint[] = [];
  for (const p of points) {
    const near = out.find((x) => dist(x, p) < 0.02);
    if (!near) out.push(p);
  }
  return out;
}

function fitZoom(points: GeoPoint[]): { center: GeoPoint; zoom: number } {
  if (points.length === 0) {
    return { center: { lat: 21.1702, lng: 72.8311, label: "India" }, zoom: 11 };
  }
  if (points.length === 1) {
    return { center: points[0], zoom: 13 };
  }
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const center = {
    lat: (Math.min(...lats) + Math.max(...lats)) / 2,
    lng: (Math.min(...lngs) + Math.max(...lngs)) / 2,
    label: "",
  };
  const span = Math.max(Math.max(...lats) - Math.min(...lats), Math.max(...lngs) - Math.min(...lngs));
  const zoom = span > 8 ? 5 : span > 2 ? 7 : span > 0.5 ? 9 : span > 0.08 ? 11 : 13;
  return { center, zoom };
}

export async function buildTrackMapRoute(
  parsed: ParsedShiprocketTrack,
  rawFirstTrack: Record<string, unknown> | undefined,
  shipping?: ShippingHints,
): Promise<TrackMapRoute | undefined> {
  const hints: ShippingHints = {
    city: shipping?.city,
    state: shipping?.state,
    pincode: shipping?.pincode,
  };

  const resolved: GeoPoint[] = [];

  const originFromApi = coordsFromRecord({
    latitude: rawFirstTrack?.pickup_latitude ?? rawFirstTrack?.origin_latitude,
    longitude: rawFirstTrack?.pickup_longitude ?? rawFirstTrack?.origin_longitude,
    lat: rawFirstTrack?.pickup_lat,
    lng: rawFirstTrack?.pickup_long,
  });
  if (originFromApi) {
    resolved.push({ ...originFromApi, label: parsed.origin ?? "Origin" });
  } else if (parsed.origin) {
    const g = await geocodeIndia(parsed.origin, hints);
    if (g) resolved.push({ ...g, label: parsed.origin });
  }

  for (const act of [...parsed.activities].reverse()) {
    if (!act.location) continue;
    const g = await geocodeIndia(act.location, hints);
    if (g) resolved.push({ ...g, label: act.location });
  }

  const destFromApi = coordsFromRecord({
    latitude: rawFirstTrack?.consignee_latitude ?? rawFirstTrack?.customer_latitude,
    longitude: rawFirstTrack?.consignee_longitude ?? rawFirstTrack?.customer_longitude,
    lat: rawFirstTrack?.consignee_lat,
    lng: rawFirstTrack?.consignee_long,
  });
  if (destFromApi) {
    resolved.push({ ...destFromApi, label: parsed.destination ?? "Your address" });
  } else {
    const destLabel =
      parsed.destination ?? [hints.city, hints.state].filter(Boolean).join(", ");
    if (destLabel || hints.pincode) {
      const g = await geocodeIndia(destLabel || hints.pincode!, hints);
      if (g) resolved.push({ ...g, label: destLabel || "Your address" });
    }
  }

  const points = dedupePoints(resolved);
  if (points.length === 0) return undefined;

  const polyline: Array<[number, number]> = points.map((p) => [p.lat, p.lng]);
  const currentIndex = Math.max(0, polyline.length - 1);
  const { center, zoom } = fitZoom(points);

  return {
    polyline,
    currentIndex,
    center: { lat: center.lat, lng: center.lng },
    zoom,
    points: points.map((p, i) => ({
      lat: p.lat,
      lng: p.lng,
      label: p.label,
      kind:
        i === 0
          ? ("origin" as const)
          : i === points.length - 1
            ? ("destination" as const)
            : i === currentIndex
              ? ("current" as const)
              : ("checkpoint" as const),
    })),
  };
}
