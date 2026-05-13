/**
 * Normalizes URLs pasted in admin (CDN / gallery fields).
 * Many UIs copy host/path without a scheme; Zod requires `/` or `http(s)`.
 */
export function normalizeAdminImageUrl(raw: string): string {
  const s = raw.trim();
  if (!s) return "";
  if (s.startsWith("//")) return `https:${s}`;
  if (s.startsWith("/")) return s;
  if (/^https?:\/\//i.test(s)) return s;
  const firstSeg = s.split("/")[0] ?? "";
  if (firstSeg.includes(".") && !/\s/.test(s)) return `https://${s}`;
  return s;
}
