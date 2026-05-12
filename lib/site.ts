/** Exact copy for text lockup + accessibility (matches brand artwork). */
export const SITE_BRAND_NAME = "Vi.Luxora";
export const SITE_BRAND_TAGLINE = "LET YOUR NAILS DO THE SPARKLING";

/** Official lockup in `/public` — used by `SiteBrandLogo` (transparent PNG recommended). */
export const SITE_BRAND_LOGO_SRC = "/vi-luxora-brand.png";
export const SITE_BRAND_LOGO_ALT = `${SITE_BRAND_NAME} — ${SITE_BRAND_TAGLINE}`;

/** WhatsApp chat (India): display without +91; wa.me uses country code + number without leading 0 */
export const WHATSAPP_E164 = "918401047370";
export const WHATSAPP_DISPLAY = "8401047370";
export const WHATSAPP_HREF = `https://wa.me/${WHATSAPP_E164}`;

const rawInstagramUrl = (process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "").trim();

/** Instagram profile URL (path is lowercase; display name is @Vi.Luxora). Override in `.env.local`. */
export const INSTAGRAM_URL = rawInstagramUrl || "https://www.instagram.com/vi.luxora";

const rawIgHandle = (process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE ?? "").trim();

/** Public handle shown on site — default @Vi.Luxora. Override with NEXT_PUBLIC_INSTAGRAM_HANDLE if needed. */
export const INSTAGRAM_HANDLE = rawIgHandle
  ? rawIgHandle.startsWith("@")
    ? rawIgHandle
    : `@${rawIgHandle}`
  : "@Vi.Luxora";
