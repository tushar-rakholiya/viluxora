"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { HERO_FEATURE_CARDS } from "@/lib/home-hero-config";
import { SiteBrandLogo } from "@/components/layout/SiteBrandLogo";

export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 vx-hero-gradient" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_65%_at_90%_15%,rgba(255,255,255,0.55),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_10%_85%,rgba(255,255,255,0.35),transparent_50%)]" />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl">
          <motion.div
            className="flex flex-col gap-8"
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="vx-glass-saas rounded-3xl p-8 sm:p-10">
              <SiteBrandLogo variant="hero" />
              <h1 className="mt-6 font-[family-name:var(--font-display)] text-3xl font-semibold leading-tight text-[#3f3558] sm:text-4xl lg:text-[2.65rem]">
                Luxury press-on nails that feel like salon perfection
              </h1>
              <p className="mt-4 text-lg font-light text-[#534a68]/90">
                Reusable · lightweight · delivered to your door
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/shop">Shop now</Button>
                <Button href="/#featured" variant="secondary">
                  View collection
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {HERO_FEATURE_CARDS.map((card) => (
                <div key={card.title} className="vx-glass-saas rounded-2xl p-5">
                  <p className="text-sm font-semibold tracking-wide text-[#4a4060]">{card.title}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#5c5470]/90">{card.body}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
