/** Strip BOM / zero-width / other invisible chars often pasted from dashboards or Slack. */
const INVISIBLE = /[\uFEFF\u200B-\u200D\u2060\u180E]/g;

/**
 * Normalize RESEND_API_KEY from env (Vercel / .env) — strips invisible chars, `Bearer ` prefix, wrapping quotes.
 */
export function getResendApiKey(): string | undefined {
  let k = (process.env.RESEND_API_KEY ?? "").replace(INVISIBLE, "").trim();
  if (!k) return undefined;
  if ((k.startsWith('"') && k.endsWith('"')) || (k.startsWith("'") && k.endsWith("'"))) {
    k = k.slice(1, -1).replace(INVISIBLE, "").trim();
  }
  k = k.replace(/^Bearer\s+/i, "").replace(INVISIBLE, "").trim();
  return k || undefined;
}

/** `From` for OTP / account mail — collapses bad newlines from pasted env values. */
export function getResendFromForOtp(fallback = "Vi.Luxora <onboarding@resend.dev>"): string {
  const raw =
    (process.env.EMAIL_FROM ?? "").replace(INVISIBLE, "").trim() ||
    (process.env.RESEND_FROM ?? "").replace(INVISIBLE, "").trim() ||
    "";
  if (!raw) return fallback;
  let f = raw.replace(/[\r\n\t]+/g, " ").replace(INVISIBLE, "").trim();
  if ((f.startsWith('"') && f.endsWith('"')) || (f.startsWith("'") && f.endsWith("'"))) {
    f = f.slice(1, -1).replace(INVISIBLE, "").trim();
  }
  return f || fallback;
}

/** Safe for logs — no secret material. */
export function resendKeyDiagnostics(): {
  rawEnvSet: boolean;
  normalizedLength: number;
  looksLikeResendKey: boolean;
} {
  const k = getResendApiKey();
  return {
    rawEnvSet: Boolean((process.env.RESEND_API_KEY ?? "").length),
    normalizedLength: k?.length ?? 0,
    looksLikeResendKey: k?.startsWith("re_") ?? false,
  };
}
