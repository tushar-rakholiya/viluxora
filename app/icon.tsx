import { ImageResponse } from "next/og";

/** Pink brand favicon — readable in browser tabs + Google Search (not the wide wordmark). */
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

const PINK = "#FF3E6C";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: PINK,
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
              fontSize: 200,
              fontWeight: 800,
              letterSpacing: -6,
              fontFamily:
                'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
            }}
          >
            Vi.
          </div>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              letterSpacing: 6,
              fontFamily:
                'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
              marginTop: 8,
              opacity: 0.95,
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
