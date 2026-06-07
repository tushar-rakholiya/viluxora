/**
 * Shiprocket REST helpers — token cached in-memory per runtime.
 * Docs: https://apidocs.shiprocket.in/
 *
 * Credentials: create an API User in Shiprocket (Settings → API → Configure).
 * Use that email/password in env — NOT your main Shiprocket panel login.
 */

import { formatShiprocketAuthError } from "@/lib/shiprocket-auth-errors";

let cachedToken: { token: string; expiresAt: number } | null = null;

function trimEnv(v: string | undefined): string | undefined {
  if (!v) return undefined;
  return v.trim().replace(/^["']|["']$/g, "");
}

async function getToken(): Promise<string> {
  const staticToken = trimEnv(process.env.SHIPROCKET_API_TOKEN);
  if (staticToken) return staticToken;

  const email = trimEnv(process.env.SHIPROCKET_EMAIL);
  const password = trimEnv(process.env.SHIPROCKET_PASSWORD);
  if (!email || !password) {
    throw new Error(
      "SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD must be set (Shiprocket API User — see Settings → API in Shiprocket panel)",
    );
  }
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 60_000) {
    return cachedToken.token;
  }
  const res = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(formatShiprocketAuthError(res.status, text));
  }
  let data: { token?: string; message?: string };
  try {
    data = JSON.parse(text) as { token?: string; message?: string };
  } catch {
    throw new Error(`Shiprocket auth invalid response: ${text.slice(0, 200)}`);
  }
  if (!data.token) {
    throw new Error(data.message || "Shiprocket: no token in response");
  }
  cachedToken = { token: data.token, expiresAt: now + 9 * 24 * 60 * 60 * 1000 };
  return data.token;
}

export interface CreateShipmentInput {
  orderId: string;
  orderDate: string;
  pickupLocation?: string;
  billing_customer_name: string;
  billing_last_name?: string;
  billing_address: string;
  billing_address_2?: string;
  billing_city: string;
  billing_pincode: string;
  billing_state: string;
  billing_country: string;
  billing_email?: string;
  billing_phone: string;
  order_items: Array<{
    name: string;
    sku: string;
    units: number;
    selling_price: number;
  }>;
  payment_method: "Prepaid" | "COD";
  sub_total: number;
  total_discount?: number;
  length?: number;
  breadth?: number;
  height?: number;
  weight?: number;
}

export async function shiprocketCreateOrder(
  body: CreateShipmentInput
): Promise<{ order_id?: number; shipment_id?: number; awb_code?: string; label_url?: string }> {
  const token = await getToken();

  const payload: Record<string, unknown> = {
    order_id: body.orderId,
    order_date: body.orderDate,
    pickup_location: body.pickupLocation ?? "Primary",
    billing_customer_name: body.billing_customer_name,
    billing_last_name: body.billing_last_name,
    billing_address: body.billing_address,
    billing_address_2: body.billing_address_2,
    billing_city: body.billing_city,
    billing_pincode: body.billing_pincode,
    billing_state: body.billing_state,
    billing_country: body.billing_country || "India",
    billing_email: body.billing_email,
    billing_phone: body.billing_phone,
    billing_isd_code: "+91",
    shipping_is_billing: true,
    shipping_customer_name: body.billing_customer_name,
    shipping_last_name: body.billing_last_name,
    shipping_address: body.billing_address,
    shipping_address_2: body.billing_address_2,
    shipping_city: body.billing_city,
    shipping_pincode: body.billing_pincode,
    shipping_state: body.billing_state,
    shipping_country: body.billing_country || "India",
    shipping_email: body.billing_email,
    shipping_phone: body.billing_phone,
    order_items: body.order_items,
    payment_method: body.payment_method,
    sub_total: body.sub_total,
    total_discount: body.total_discount ?? 0,
    shipping_charges: 0,
    giftwrap_charges: 0,
    transaction_charges: 0,
    length: body.length ?? 20,
    breadth: body.breadth ?? 15,
    height: body.height ?? 3,
    weight: body.weight ?? 0.2,
  };

  const res = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  let json: Record<string, unknown>;
  try {
    json = JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new Error(`Shiprocket create order invalid JSON: ${text}`);
  }
  if (!res.ok) {
    const msg =
      typeof json.message === "string"
        ? json.message
        : typeof json.error === "string"
          ? json.error
          : text.slice(0, 400);
    throw new Error(`Shiprocket create order failed: ${res.status} ${msg}`);
  }

  if (json.status_code != null && Number(json.status_code) >= 400) {
    const msg = typeof json.message === "string" ? json.message : text.slice(0, 400);
    throw new Error(`Shiprocket create order rejected: ${msg}`);
  }

  return normalizeShiprocketAdhocCreateResponse(json);
}

/** List pickup location names configured in Shiprocket account. */
export async function shiprocketListPickupLocations(): Promise<string[]> {
  const token = await getToken();
  const res = await fetch("https://apiv2.shiprocket.in/v1/external/settings/company/pickup", {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const text = await res.text();
  let json: Record<string, unknown>;
  try {
    json = JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new Error(`Shiprocket pickup list invalid JSON: ${text.slice(0, 200)}`);
  }
  if (!res.ok) {
    throw new Error(`Shiprocket pickup list failed: ${res.status} ${json.message ?? text.slice(0, 200)}`);
  }

  const data = json.data;
  const rows = Array.isArray(data)
    ? data
    : data && typeof data === "object" && Array.isArray((data as Record<string, unknown>).shipping_address)
      ? ((data as Record<string, unknown>).shipping_address as unknown[])
      : [];

  const names: string[] = [];
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const name = (row as Record<string, unknown>).pickup_location;
    if (typeof name === "string" && name.trim()) names.push(name.trim());
  }
  return names;
}

/** Shiprocket sometimes nests ids under `payload` / `data` / `order`. */
export function normalizeShiprocketAdhocCreateResponse(
  json: Record<string, unknown>
): { order_id?: number; shipment_id?: number; awb_code?: string; label_url?: string } {
  const candidates: Record<string, unknown>[] = [json];
  for (const key of ["payload", "data", "order", "shipment"] as const) {
    const v = json[key];
    if (v && typeof v === "object" && !Array.isArray(v)) {
      candidates.push(v as Record<string, unknown>);
    }
  }

  let order_id: number | undefined;
  let shipment_id: number | undefined;
  let awb_code: string | undefined;
  let label_url: string | undefined;

  const num = (x: unknown): number | undefined => {
    if (typeof x === "number" && !Number.isNaN(x)) return x;
    if (typeof x === "string" && x.trim() !== "" && !Number.isNaN(Number(x))) return Number(x);
    return undefined;
  };
  const str = (x: unknown): string | undefined =>
    typeof x === "string" && x.trim() !== "" ? x.trim() : undefined;

  for (const o of candidates) {
    order_id ??= num(o.order_id);
    shipment_id ??= num(o.shipment_id);
    awb_code ??= str(o.awb_code);
    label_url ??= str(o.label_url);
    // Alternate keys seen in older responses
    order_id ??= num(o.shiprocket_order_id);
    shipment_id ??= num(o.shipmentId);
    awb_code ??= str(o.awb);
  }

  return { order_id, shipment_id, awb_code, label_url };
}

/** Track shipment by AWB (requires Shiprocket credentials). */
export async function shiprocketTrackByAwb(awb: string): Promise<Record<string, unknown>> {
  const trimmed = awb.trim();
  const token = await getToken();
  const res = await fetch(
    `https://apiv2.shiprocket.in/v1/external/courier/track/awb/${encodeURIComponent(trimmed)}`,
    { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
  );
  const text = await res.text();
  try {
    const json = JSON.parse(text) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ...json,
        api_error: true,
        status: res.status,
        message: typeof json.message === "string" ? json.message : text.slice(0, 200),
      };
    }
    return json;
  } catch {
    return { parse_error: true, raw: text, status: res.status };
  }
}
