import { normalizeAdminImageUrl } from "@/lib/admin-image-url";

/** Mutates a shallow copy so API validation accepts common admin paste mistakes. */
export function normalizeProductPayloadForValidation(body: unknown): unknown {
  if (!body || typeof body !== "object" || Array.isArray(body)) return body;
  const b = { ...(body as Record<string, unknown>) };
  if (Array.isArray(b.images)) {
    b.images = b.images
      .map((x) => normalizeAdminImageUrl(typeof x === "string" ? x : String(x)))
      .filter(Boolean);
  }
  return b;
}
