"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { WHATSAPP_HREF, WHATSAPP_DISPLAY } from "@/lib/site";

const slides = [
  { src: "/home/customize/nails-customization-1.jpg", alt: "Design your dream nails — blue set" },
  { src: "/home/customize/nails-customization-2.jpg", alt: "Design your dream nails — green set" },
];

export function CustomizeNailsSection() {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);

  const active = useMemo(() => slides[idx % slides.length]!, [idx]);

  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setIdx((v) => (v + 1) % slides.length), 3200);
    return () => window.clearInterval(t);
  }, [reduce]);

  return (
    <section className="bg-white py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative">
          <div className="relative aspect-[21/9] w-full overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.src}
                initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 1.01 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.995 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={active.src}
                  alt={active.alt}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 1200px"
                  priority={idx === 0}
                />
              </motion.div>
            </AnimatePresence>

            {/* Clickable hotspot over the BOOK NOW area (matches your image layout). */}
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Book now on WhatsApp +91 ${WHATSAPP_DISPLAY}`}
              className="absolute left-[5%] top-[64%] h-[18%] w-[32%] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/40"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
