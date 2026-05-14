import { getResendApiKey } from "@/lib/resend-key";

export type AccountOtpReason = "forgot" | "locked";

/**
 * Sends a 6-digit code via Resend (same transport as password flows).
 */
export async function sendAccountOtpEmail(
  to: string,
  code: string,
  reason: AccountOtpReason
): Promise<{ ok: true } | { ok: false; reason: "missing_key" | "api_error"; detail?: string }> {
  const key = getResendApiKey();
  const from =
    process.env.EMAIL_FROM?.trim() ||
    process.env.RESEND_FROM?.trim() ||
    "Vi.Luxora <onboarding@resend.dev>";

  if (!key) {
    return { ok: false, reason: "missing_key" };
  }

  const isLocked = reason === "locked";
  const subject = isLocked
    ? "Security code for your Vi.Luxora account"
    : "Your Vi.Luxora password reset code";
  const intro = isLocked
    ? `<p>We paused sign-in for this email after several failed password attempts. Use the code below to verify it’s you and set a new password.</p>`
    : `<p>You asked to reset your Vi.Luxora password. Use this code to continue:</p>`;

  const html = `
  <div style="font-family:system-ui,sans-serif;line-height:1.5;color:#3f3558;max-width:480px">
    <p>Hi,</p>
    ${intro}
    <p style="font-size:28px;letter-spacing:0.3em;font-weight:700;margin:24px 0;color:#111111">${code}</p>
    <p style="font-size:13px;color:#6b5b8c">This code expires in <strong>15 minutes</strong>. If you didn’t request this, you can ignore this email.</p>
  </div>`;

  const textLines = isLocked
    ? [
        "We paused sign-in for this email after several failed password attempts.",
        "Use this code to verify it is you and set a new password:",
        "",
        `Code: ${code}`,
        "",
        "This code expires in 15 minutes. If you did not request this, you can ignore this email.",
      ]
    : [
        "You asked to reset your Vi.Luxora password.",
        "Use this code to continue:",
        "",
        `Code: ${code}`,
        "",
        "This code expires in 15 minutes. If you did not request this, you can ignore this email.",
      ];
  const text = ["Hi,", "", ...textLines].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      html,
      text,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    return {
      ok: false,
      reason: "api_error",
      detail: `${res.status} ${body}`.slice(0, 500),
    };
  }
  return { ok: true };
}
