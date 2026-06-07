import { shiprocketStatusLabel } from "@/lib/shiprocket-status-labels";

export type ShiprocketTrackActivity = {
  date: string;
  activity: string;
  location: string;
  status: string;
};

export type ParsedShiprocketTrack = {
  currentStatus?: string;
  statusCode?: number;
  etd?: string;
  trackUrl?: string;
  awb?: string;
  courierName?: string;
  origin?: string;
  destination?: string;
  pickupDate?: string;
  deliveredDate?: string;
  lastLocation?: string;
  activities: ShiprocketTrackActivity[];
};

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

function num(v: unknown): number | undefined {
  if (typeof v === "number" && !Number.isNaN(v)) return v;
  if (typeof v === "string" && /^\d+$/.test(v.trim())) return parseInt(v.trim(), 10);
  return undefined;
}

function arr(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function pickTrackingRoot(raw: Record<string, unknown>): Record<string, unknown> {
  if (raw.tracking_data && typeof raw.tracking_data === "object" && !Array.isArray(raw.tracking_data)) {
    return raw.tracking_data as Record<string, unknown>;
  }

  const dataRow = arr(raw.data)[0];
  if (dataRow && typeof dataRow === "object" && !Array.isArray(dataRow)) {
    const row = dataRow as Record<string, unknown>;
    if (row.tracking_data && typeof row.tracking_data === "object") {
      return row.tracking_data as Record<string, unknown>;
    }
    return row;
  }

  return raw;
}

/** First shipment_track row from raw Shiprocket JSON (for lat/lng). */
export function getShiprocketFirstTrack(raw: Record<string, unknown>): Record<string, unknown> | undefined {
  const trackingObj = pickTrackingRoot(raw);
  const trackRows = arr(trackingObj.shipment_track);
  const row = trackRows[0];
  return row && typeof row === "object" ? (row as Record<string, unknown>) : undefined;
}

/**
 * Normalizes Shiprocket track/awb API JSON into a stable shape for the storefront.
 */
export function parseShiprocketTrackPayload(raw: Record<string, unknown>): ParsedShiprocketTrack {
  if (raw.api_error) {
    return {
      trackUrl: str(raw.track_url),
      activities: [],
      awb: str(raw.awb),
    };
  }

  const trackingObj = pickTrackingRoot(raw);

  const trackRows = arr(trackingObj.shipment_track);
  const firstTrack =
    trackRows[0] && typeof trackRows[0] === "object"
      ? (trackRows[0] as Record<string, unknown>)
      : undefined;

  const activities: ShiprocketTrackActivity[] = arr(trackingObj.shipment_track_activities)
    .map((row) => {
      if (!row || typeof row !== "object") return null;
      const a = row as Record<string, unknown>;
      const activity = str(a.activity) ?? str(a.status) ?? "";
      if (!activity) return null;
      return {
        date: str(a.date) ?? "",
        activity,
        location: str(a.location) ?? "",
        status: str(a["sr-status-label"]) ?? str(a.status) ?? "",
      };
    })
    .filter((x): x is ShiprocketTrackActivity => x !== null);

  const statusCode =
    num(trackingObj.shipment_status) ??
    num(firstTrack?.shipment_status) ??
    num(firstTrack?.current_status_id);

  const rawStatus =
    str(firstTrack?.current_status) ??
    str(trackingObj.shipment_status) ??
    str(trackingObj.track_status) ??
    activities[0]?.status;

  const currentStatus = shiprocketStatusLabel(statusCode, rawStatus) ?? rawStatus;

  const lastLocation =
    activities.find((a) => a.location)?.location ??
    str(firstTrack?.destination) ??
    str(firstTrack?.consignee_name);

  const cityState = [str(firstTrack?.consignee_city), str(firstTrack?.consignee_state)]
    .filter(Boolean)
    .join(", ");

  return {
    currentStatus,
    statusCode,
    etd: str(trackingObj.etd) ?? str(firstTrack?.edd) ?? str(firstTrack?.etd),
    trackUrl: str(trackingObj.track_url) ?? str(raw.track_url),
    awb: str(firstTrack?.awb_code) ?? str(raw.awb),
    courierName: str(firstTrack?.courier_name) ?? str(firstTrack?.courier_company_name),
    origin: str(firstTrack?.origin) ?? str(firstTrack?.pickup_location),
    destination:
      str(firstTrack?.destination) ??
      str(firstTrack?.consignee_name) ??
      (cityState || undefined),
    pickupDate: str(firstTrack?.pickup_date) ?? str(firstTrack?.picked_up_date),
    deliveredDate: str(firstTrack?.delivered_date),
    lastLocation,
    activities,
  };
}
