/** Geocode Indian addresses / pincodes for live map (Nominatim + cache). */

export type GeoPoint = { lat: number; lng: number; label: string };

const cache = new Map<string, GeoPoint | null>();

function cacheKey(q: string) {
  return q.toLowerCase().replace(/\s+/g, " ").trim();
}

function parseCoord(v: unknown): number | undefined {
  if (typeof v === "number" && !Number.isNaN(v) && Math.abs(v) <= 180) return v;
  if (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v))) return Number(v);
  return undefined;
}

/** Try to read lat/lng from Shiprocket-style objects. */
export function coordsFromRecord(row: Record<string, unknown> | undefined): GeoPoint | null {
  if (!row) return null;
  const lat =
    parseCoord(row.latitude) ??
    parseCoord(row.lat) ??
    parseCoord(row.consignee_latitude) ??
    parseCoord(row.customer_latitude) ??
    parseCoord(row.pickup_latitude);
  const lng =
    parseCoord(row.longitude) ??
    parseCoord(row.lng) ??
    parseCoord(row.consignee_longitude) ??
    parseCoord(row.customer_longitude) ??
    parseCoord(row.pickup_longitude);
  if (lat == null || lng == null) return null;
  return { lat, lng, label: "" };
}

async function nominatimSearch(query: string): Promise<GeoPoint | null> {
  const key = cacheKey(query);
  if (cache.has(key)) return cache.get(key) ?? null;

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "in");

  try {
    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "ViLuxoraTrack/1.0 (order-tracking; contact@viluxora.in)",
        Accept: "application/json",
      },
      next: { revalidate: 86400 },
    });
    if (!res.ok) {
      cache.set(key, null);
      return null;
    }
    const rows = (await res.json()) as Array<{ lat?: string; lon?: string; display_name?: string }>;
    const hit = rows[0];
    if (!hit?.lat || !hit.lon) {
      cache.set(key, null);
      return null;
    }
    const point: GeoPoint = {
      lat: parseFloat(hit.lat),
      lng: parseFloat(hit.lon),
      label: hit.display_name ?? query,
    };
    cache.set(key, point);
    return point;
  } catch {
    cache.set(key, null);
    return null;
  }
}

/** Geocode a place name or pincode in India. */
export async function geocodeIndia(
  label: string,
  hints?: { pincode?: string; city?: string; state?: string },
): Promise<GeoPoint | null> {
  const trimmed = label.trim();
  const pin = hints?.pincode?.replace(/\D/g, "").slice(0, 6);
  const queries: string[] = [];

  if (pin && pin.length === 6) {
    queries.push(`${pin}, India`);
  }
  if (trimmed) {
    queries.push(`${trimmed}, India`);
    if (hints?.state) queries.push(`${trimmed}, ${hints.state}, India`);
    if (hints?.city && hints?.state) queries.push(`${hints.city}, ${hints.state}, India`);
  } else if (hints?.city) {
    queries.push(`${hints.city}, ${hints.state ?? "India"}, India`);
  }

  for (const q of queries) {
    const hit = await nominatimSearch(q);
    if (hit) return { ...hit, label: trimmed || hit.label };
  }
  return null;
}
