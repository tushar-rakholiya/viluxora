/**
 * Shiprocket REST helpers — token cached in-memory per runtime.
 * Docs: https://apidocs.shiprocket.in/
 */

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) {
    throw new Error("SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD must be set");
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
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Shiprocket auth failed: ${res.status} ${t}`);
  }
  const data = (await res.json()) as { token?: string; message?: string };
  if (!data.token) {
    throw new Error(data.message || "Shiprocket: no token");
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
    sku?: string;
    units: number;
    selling_price: number;
  }>;
  payment_method: "Prepaid" | "COD";
  sub_total: number;
  length?: number;
  breadth?: number;
  height?: number;
  weight?: number;
}

export async function shiprocketCreateOrder(
  body: CreateShipmentInput
): Promise<{ order_id?: number; shipment_id?: number; awb_code?: string; label_url?: string }> {
  const token = await getToken();
  const res = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json: Record<string, unknown>;
  try {
    json = JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new Error(`Shiprocket create order invalid JSON: ${text}`);
  }
  if (!res.ok) {
    throw new Error(
      `Shiprocket create order failed: ${res.status} ${json.message || text}`
    );
  }
  return json as {
    order_id?: number;
    shipment_id?: number;
    awb_code?: string;
    label_url?: string;
  };
}

/** Track shipment by AWB (requires Shiprocket credentials). */
export async function shiprocketTrackByAwb(awb: string): Promise<Record<string, unknown>> {
  const token = await getToken();
  const res = await fetch(
    `https://apiv2.shiprocket.in/v1/external/courier/track/awb/${encodeURIComponent(awb.trim())}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const text = await res.text();
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { parse_error: true, raw: text, status: res.status };
  }
}
