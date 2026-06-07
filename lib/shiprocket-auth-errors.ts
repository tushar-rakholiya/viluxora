/** User-facing help when Shiprocket auth fails (common on Vercel). */

export function formatShiprocketAuthError(status: number, rawBody: string): string {
  let message = rawBody;
  try {
    const j = JSON.parse(rawBody) as { message?: string };
    if (typeof j.message === "string") message = j.message;
  } catch {
    /* use raw */
  }

  if (status === 403) {
    return [
      "Shiprocket login blocked (403 Access forbidden).",
      "",
      "Fix — use an API User, NOT your normal Shiprocket website login:",
      "1. Shiprocket panel → Settings → API → Configure → Create API User",
      "2. Use a NEW email (not your main Shiprocket email) + set a password",
      "3. Leave “Allowed IP” empty (Vercel has no fixed IP) or API calls will fail",
      "4. In Vercel env set SHIPROCKET_EMAIL + SHIPROCKET_PASSWORD to that API user",
      "5. Redeploy, then click Send to Shiprocket again",
      "",
      `Shiprocket said: ${message}`,
    ].join("\n");
  }

  if (status === 401) {
    return `Shiprocket login failed (401). Check SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD on Vercel — must be API user credentials. ${message}`;
  }

  return `Shiprocket auth failed (${status}): ${message}`;
}
