/**
 * Normalize RESEND_API_KEY from env (Vercel / .env) — strips accidental `Bearer ` prefix and wrapping quotes.
 */
export function getResendApiKey(): string | undefined {
  let k = process.env.RESEND_API_KEY?.trim();
  if (!k) return undefined;
  if ((k.startsWith('"') && k.endsWith('"')) || (k.startsWith("'") && k.endsWith("'"))) {
    k = k.slice(1, -1).trim();
  }
  k = k.replace(/^Bearer\s+/i, "").trim();
  return k || undefined;
}
