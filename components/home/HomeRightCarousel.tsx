"use client";

import Image from "next/image";

type Slide = { src: string; alt: string };

const slides: Slide[] = [
  { src: "/home/hero-right-1.png", alt: "Press-on nail set" },
  { src: "/home/hero-right-2.png", alt: "Press-on nail set" },
];

export function HomeRightCarousel() {
  return (
    <div className="grid h-full w-full grid-cols-2 gap-6">
      {slides.map((slide, idx) => (
        <div
          key={slide.src}
          className="relative aspect-square w-full overflow-hidden bg-white/60 shadow-2xl shadow-black/10 ring-1 ring-black/5"
        >
          <Image
            src={slide.src}
            alt={slide.alt}
            fill
            priority={idx === 0}
            sizes="(max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center"
          />
        </div>
      ))}
    </div>
  );
}

