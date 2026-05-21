import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/** Square favicon for tabs + Google Search site icon (brand lockup centered on white). */
export const size = { width: 512, height: 512 };
export const contentType = "image/png";
export const runtime = "nodejs";

export default async function Icon() {
  const logoPath = join(process.cwd(), "public", "vi-luxora-logo.png");
  const buf = await readFile(logoPath);
  const src = `data:image/png;base64,${buf.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          padding: "48px",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          width={416}
          height={120}
          style={{ objectFit: "contain", maxWidth: "100%", maxHeight: "100%" }}
        />
      </div>
    ),
    { ...size },
  );
}
