/** Shiprocket public tracking URL for an AWB. */
export function shiprocketTrackingUrlFromAwb(awb: string): string {
  const trimmed = awb.trim();
  return `https://shiprocket.co/tracking/${encodeURIComponent(trimmed)}`;
}
