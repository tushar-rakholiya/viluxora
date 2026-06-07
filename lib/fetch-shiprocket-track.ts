import { shiprocketTrackByAwb } from "@/lib/shiprocket";
import { parseShiprocketTrackPayload } from "@/lib/parse-shiprocket-track";
import { shiprocketTrackingUrlFromAwb } from "@/lib/shiprocket-tracking-url";
import type { TrackShiprocketPayload } from "@/lib/track-order-api";

/** Fetch live Shiprocket scans for an AWB. Returns fallback URL even when API is empty. */
export async function fetchShiprocketTrack(awb: string): Promise<TrackShiprocketPayload | null> {
  const trimmed = awb.trim();
  if (trimmed.length < 4) return null;

  const fallbackUrl = shiprocketTrackingUrlFromAwb(trimmed);

  try {
    const raw = await shiprocketTrackByAwb(trimmed);
    if (raw.parse_error) {
      return {
        trackUrl: fallbackUrl,
        activities: [],
      };
    }

    const parsed = parseShiprocketTrackPayload(raw);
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
      activities: parsed.activities,
    };
  } catch (e) {
    console.error("[fetchShiprocketTrack]", trimmed, e);
    return {
      trackUrl: fallbackUrl,
      activities: [],
    };
  }
}
