import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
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
              fontSize: 58,
              fontWeight: 800,
              letterSpacing: -2,
              fontFamily:
                'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
            }}
          >
            Vi.
          </div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 700,
              letterSpacing: 1,
              fontFamily:
                'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
              marginTop: 4,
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
