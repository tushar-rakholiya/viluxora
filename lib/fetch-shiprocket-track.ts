import { shiprocketTrackByAwb } from "@/lib/shiprocket";
import { parseShiprocketTrackPayload, getShiprocketFirstTrack } from "@/lib/parse-shiprocket-track";
import { buildTrackMapRoute } from "@/lib/build-track-map-route";
import { shiprocketTrackingUrlFromAwb } from "@/lib/shiprocket-tracking-url";
import type { TrackShiprocketPayload } from "@/lib/track-order-api";

type ShippingHints = {
  city?: string;
  state?: string;
  pincode?: string;
};

async function enrichPayload(
  parsed: ReturnType<typeof parseShiprocketTrackPayload>,
  raw: Record<string, unknown>,
  fallbackUrl: string,
  shipping?: ShippingHints,
): Promise<TrackShiprocketPayload> {
  const firstTrack = getShiprocketFirstTrack(raw);
  let mapRoute;
  try {
    mapRoute = await buildTrackMapRoute(parsed, firstTrack, shipping);
  } catch (e) {
    console.error("[buildTrackMapRoute]", e);
  }

  return {
    currentStatus: parsed.currentStatus,
    statusCode: parsed.statusCode,
    etd: parsed.etd,
    trackUrl: parsed.trackUrl ?? fallbackUrl,
    courierName: parsed.courierName,
    origin: parsed.origin,
    destination: parsed.destination,
    pickupDate: parsed.pickupDate,
    deliveredDate: parsed.deliveredDate,
    lastLocation: parsed.lastLocation,
    mapRoute,
    activities: parsed.activities,
  };
}

/** Fetch live Shiprocket scans for an AWB. Returns fallback URL even when API is empty. */
export async function fetchShiprocketTrack(
  awb: string,
  shipping?: ShippingHints,
): Promise<TrackShiprocketPayload | null> {
  const trimmed = awb.trim();
  if (trimmed.length < 4) return null;

  const fallbackUrl = shiprocketTrackingUrlFromAwb(trimmed);
  const emptyPayload = (): TrackShiprocketPayload => ({
    trackUrl: fallbackUrl,
    activities: [],
  });

  try {
    const raw = await shiprocketTrackByAwb(trimmed);
    if (raw.parse_error) return emptyPayload();

    const parsed = parseShiprocketTrackPayload(raw);
    return enrichPayload(parsed, raw, fallbackUrl, shipping);
  } catch (e) {
    console.error("[fetchShiprocketTrack]", trimmed, e);
    return emptyPayload();
  }
}
