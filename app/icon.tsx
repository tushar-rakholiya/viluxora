import { ImageResponse } from "next/og";

/** High-contrast tab icon — wide photo wordmarks disappear at 16×16; this stays readable. */
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#FF3E6C",
          color: "#ffffff",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            lineHeight: 1,
          }}
        >
          <div
            style={{
              fontSize: 172,
              fontWeight: 800,
              letterSpacing: -8,
              fontFamily:
                'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
            }}
          >
            Vi.
          </div>
          <div
            style={{
              fontSize: 96,
              fontWeight: 700,
              letterSpacing: 4,
              fontFamily:
                'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
              marginTop: 12,
            }}
          >
            Luxora
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
