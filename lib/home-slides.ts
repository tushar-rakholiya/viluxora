import type { Slide } from "@/components/home/HomeCarousel";
import { HERO_PRIMARY_IMAGE } from "@/lib/home-hero-config";

/** Three hero-banner slides — collage + two high-res nail photography alternates */
export const HOME_SLIDES: Slide[] = [
  {
    src: HERO_PRIMARY_IMAGE,
    alt: "Vi.Luxora — luxury handcrafted press-on nails collage",
    caption: "Luxury at your fingertips",
  },
  {
    src: "https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=2400&q=88",
    alt: "Hand with long elegant manicured nails",
    caption: "Salon-level shine, press-on simple",
  },
  {
    src: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=2400&q=88",
    alt: "Colourful nail art and polish detail",
    caption: "Press on, sparkle out",
  },
];
