/**
 * Writes static pink favicon PNGs to public/ (Google crawls these reliably).
 */
import { writeFile } from "node:fs/promises";
import { ImageResponse } from "next/og.js";
import React from "react";

const PINK = "#FF3E6C";

function pinkIconElement(size) {
  const viSize = Math.round(size * 0.39);
  const luxSize = Math.round(size * 0.14);
  return React.createElement(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: PINK,
        color: "#ffffff",
      },
    },
    React.createElement(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          lineHeight: 1,
        },
      },
      React.createElement(
        "div",
        {
          style: {
            fontSize: viSize,
            fontWeight: 800,
            letterSpacing: -Math.round(size * 0.012),
            fontFamily:
              'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
          },
        },
        "Vi.",
      ),
      React.createElement(
        "div",
        {
          style: {
            fontSize: luxSize,
            fontWeight: 700,
            letterSpacing: Math.round(size * 0.012),
            fontFamily:
              'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
            marginTop: Math.round(size * 0.016),
            opacity: 0.95,
          },
        },
        "Luxora",
      ),
    ),
  );
}

async function writePng(path, size) {
  const res = new ImageResponse(pinkIconElement(size), {
    width: size,
    height: size,
  });
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(path, buf);
  console.log(`[favicon] wrote ${path} (${size}x${size})`);
}

await writePng("public/favicon-48.png", 48);
await writePng("public/favicon-192.png", 192);
await writePng("public/favicon-512.png", 512);
await writePng("public/favicon.ico", 48);
