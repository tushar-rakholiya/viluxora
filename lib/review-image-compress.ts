/** Resize + JPEG compress so review photo fits DB + request limits (base64 grows ~4/3 of bytes). */
export async function compressReviewPhotoFile(
  file: File,
  opts?: { maxEdge?: number; maxDataUrlChars?: number }
): Promise<string> {
  const maxEdge = opts?.maxEdge ?? 1280;
  const maxDataUrlChars = opts?.maxDataUrlChars ?? 900_000;

  const bitmap = await createImageBitmap(file);
  try {
    let w = bitmap.width;
    let h = bitmap.height;
    const scale = Math.min(1, maxEdge / Math.max(w, h));
    w = Math.max(1, Math.round(w * scale));
    h = Math.max(1, Math.round(h * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No canvas context");
    ctx.drawImage(bitmap, 0, 0, w, h);

    let q = 0.82;
    let dataUrl = canvas.toDataURL("image/jpeg", q);
    while (dataUrl.length > maxDataUrlChars && q > 0.42) {
      q -= 0.06;
      dataUrl = canvas.toDataURL("image/jpeg", q);
    }
    if (dataUrl.length > maxDataUrlChars) {
      throw new Error("IMAGE_TOO_LARGE");
    }
    return dataUrl;
  } finally {
    bitmap.close();
  }
}
