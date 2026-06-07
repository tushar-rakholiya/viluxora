export type ShiprocketTrackActivity = {
  date: string;
  activity: string;
  location: string;
  status: string;
};

export type ParsedShiprocketTrack = {
  currentStatus?: string;
  etd?: string;
  trackUrl?: string;
  awb?: string;
  activities: ShiprocketTrackActivity[];
};

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

function arr(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

/**
 * Normalizes Shiprocket track/awb API JSON into a stable shape for the storefront.
 */
export function parseShiprocketTrackPayload(raw: Record<string, unknown>): ParsedShiprocketTrack {
  const root = raw as Record<string, unknown>;

  if (root.api_error) {
    return {
      trackUrl: undefined,
      activities: [],
      awb: str(root.awb),
    };
  }

  const dataRow = arr(root.data)[0];
  const tracking =
    (root.tracking_data as Record<string, unknown> | undefined) ??
    (dataRow && typeof dataRow === "object"
      ? ((dataRow as Record<string, unknown>).tracking_data as Record<string, unknown> | undefined)
      : undefined) ??
    (typeof dataRow === "object" && dataRow !== null && !Array.isArray(dataRow)
      ? (dataRow as Record<string, unknown>)
      : undefined) ??
    root;

  const trackingObj =
    tracking && typeof tracking === "object" && !Array.isArray(tracking)
      ? (tracking as Record<string, unknown>)
      : {};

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

  return {
    currentStatus:
      str(firstTrack?.current_status) ??
      str(trackingObj.shipment_status) ??
      str(trackingObj.track_status),
    etd: str(trackingObj.etd) ?? str(firstTrack?.edd),
    trackUrl: str(trackingObj.track_url) ?? str(root.track_url),
    awb: str(firstTrack?.awb_code) ?? str(root.awb),
    activities,
  };
}
