/** Admin / API-safe message when Resend (or SMTP) blocks delivery. */
export function userMessageForResendFailure(result: {
  ok: false;
  reason: string;
  detail?: string;
}): string {
  if (result.reason === "missing_key") {
    return "Email is not configured on the server. Add RESEND_API_KEY in Vercel → Environment Variables, then redeploy.";
  }

  const detail = (result.detail ?? "").toLowerCase();

  if (
    detail.includes("only send testing") ||
    detail.includes("verify a domain") ||
    detail.includes("testing emails")
  ) {
    return (
      "Resend test mode: emails only go to your Resend signup address until viluxora.in is verified. " +
      "Verify viluxora.in in Resend → Domains, set EMAIL_FROM on Vercel (e.g. orders@viluxora.in), then redeploy."
    );
  }

  if (detail.includes("domain") && (detail.includes("not verified") || detail.includes("verify"))) {
    return "EMAIL_FROM domain is not verified in Resend. Verify viluxora.in and update EMAIL_FROM on Vercel.";
  }

  if (detail.includes("invalid") && detail.includes("from")) {
    return "EMAIL_FROM is invalid. Use: Vi.Luxora <orders@viluxora.in> with a verified domain.";
  }

  const short = result.detail?.replace(/\s+/g, " ").slice(0, 160);
  return short
    ? `Email was not delivered: ${short}`
    : "Email was not delivered. Check Resend → Logs and Vercel env RESEND_API_KEY / EMAIL_FROM.";
}
