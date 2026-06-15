/**
 * Compress home hero JPEGs → WebP + smaller JPEG (run on prebuild).
 * Source files can stay large in repo; deployed site uses optimized outputs only.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const DIR = "public/home";
const MAX_WIDTH = 1920;
const WEBP_QUALITY = 80;
const JPEG_QUALITY = 82;

const SOURCES = [
  { in: "home-hero.jpeg", webp: "home-hero.webp", jpeg: "home-hero-opt.jpeg" },
  { in: "home-hero-2.jpeg", webp: "home-hero-2.webp", jpeg: "home-hero-2-opt.jpeg" },
  { in: "home-hero-desktop.png", webp: "home-hero-desktop.webp", jpeg: "home-hero-desktop-opt.jpeg" },
  { in: "home-hero-mobile.png", webp: "home-hero-mobile.webp", jpeg: "home-hero-mobile-opt.jpeg" },
];

for (const { in: inputName, webp, jpeg } of SOURCES) {
  const inputPath = join(DIR, inputName);
  if (!existsSync(inputPath)) {
    console.warn(`[hero] skip — missing ${inputPath}`);
    continue;
  }

  const pipeline = sharp(inputPath).rotate().resize({
    width: MAX_WIDTH,
    withoutEnlargement: true,
  });

  await pipeline.clone().webp({ quality: WEBP_QUALITY, effort: 4 }).toFile(join(DIR, webp));
  await pipeline
    .clone()
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
    .toFile(join(DIR, jpeg));

  const inStat = (await sharp(inputPath).metadata()).width;
  console.log(`[hero] optimized ${inputName} → ${webp}, ${jpeg} (source width ${inStat}px)`);
}
