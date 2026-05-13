/** Canonical site origin for links in emails (no trailing slash). */
export function getSiteBaseUrl(): string {
  const fromEnv = (process.env.NEXTAUTH_URL ?? "").trim();
  if (fromEnv) return fromEnv.replace(/\/+$/, "");

  const vercel = (process.env.VERCEL_URL ?? "").trim();
  if (vercel) {
    const host = vercel.startsWith("http") ? vercel : `https://${vercel}`;
    return host.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}
