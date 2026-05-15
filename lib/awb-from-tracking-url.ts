/** Extract AWB from Shiprocket tracking URL path. */
export function awbFromTrackingUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    const seg = u.pathname.split("/").filter(Boolean).pop();
    return seg || undefined;
  } catch {
    return undefined;
  }
}
