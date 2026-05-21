import type { MetadataRoute } from "next";
import { SITE_APPLE_TOUCH, SITE_FAVICON_ICON } from "@/lib/brand-seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vi.Luxora – Premium Nail Art",
    short_name: "Vi.Luxora",
    description:
      "Luxury press-on nails, reusable and lightweight. Salon-level sparkle delivered across India.",
    start_url: "/",
    display: "standalone",
    background_color: "#FF3E6C",
    theme_color: "#FF3E6C",
    icons: [
      { src: SITE_FAVICON_ICON, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: SITE_APPLE_TOUCH, sizes: "180x180", type: "image/png" },
    ],
  };
}
