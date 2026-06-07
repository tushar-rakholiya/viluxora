/** Human-readable labels for Shiprocket shipment_status / sr-status codes. */
const STATUS_LABELS: Record<number, string> = {
  1: "AWB assigned",
  2: "Label generated",
  3: "Pickup scheduled",
  4: "Pickup generated",
  5: "Pickup queued",
  6: "Pickup rescheduled",
  7: "Pickup complete",
  8: "In transit",
  9: "Out for delivery",
  10: "Delivered",
  11: "Cancelled",
  12: "RTO initiated",
  13: "RTO delivered",
  14: "Lost",
  15: "Damaged",
  16: "Shipment booked",
  17: "Out for pickup",
  18: "In transit",
  19: "Delivered",
  20: "Undelivered",
  21: "Delayed",
  38: "Reached destination hub",
  42: "Picked up",
};

export function shiprocketStatusLabel(code: unknown, fallback?: string): string | undefined {
  if (typeof fallback === "string" && fallback.trim()) return fallback.trim();
  const n =
    typeof code === "number"
      ? code
      : typeof code === "string" && /^\d+$/.test(code.trim())
        ? parseInt(code.trim(), 10)
        : NaN;
  if (!Number.isNaN(n) && STATUS_LABELS[n]) return STATUS_LABELS[n];
  return fallback?.trim() || undefined;
}

export type ShipmentStatusTone = "processing" | "transit" | "delivered" | "issue" | "default";

export function shipmentStatusTone(status?: string): ShipmentStatusTone {
  const s = (status ?? "").toLowerCase();
  if (s.includes("deliver") && !s.includes("undeliver") && !s.includes("out for delivery"))
    return "delivered";
  if (s.includes("rto") || s.includes("cancel") || s.includes("lost") || s.includes("damage"))
    return "issue";
  if (s.includes("transit") || s.includes("shipped") || s.includes("out for delivery"))
    return "transit";
  if (
    s.includes("pickup") ||
    s.includes("process") ||
    s.includes("booked") ||
    s.includes("label") ||
    s.includes("awb")
  )
    return "processing";
  return "default";
}
