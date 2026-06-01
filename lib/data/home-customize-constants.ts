export type HomeCustomizeSlideDTO = {
  id: string;
  src: string;
  alt: string;
};

export type HomeCustomizeDTO = {
  priceStarting: number;
  slides: HomeCustomizeSlideDTO[];
};

/** Static defaults when DB is empty — safe for client components. */
export const FALLBACK_HOME_CUSTOMIZE: HomeCustomizeDTO = {
  priceStarting: 699,
  slides: [
    {
      id: "fallback-1",
      src: "/home/customize/nails-customization-1.jpg",
      alt: "Design your dream nails — blue set",
    },
    {
      id: "fallback-2",
      src: "/home/customize/nails-customization-2.jpg",
      alt: "Design your dream nails — green set",
    },
  ],
};
