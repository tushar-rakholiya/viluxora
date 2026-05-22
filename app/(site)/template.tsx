"use client";

import { PageTransition } from "@/components/motion/PageTransition";
import { AutoScrollReveal } from "@/components/layout/AutoScrollReveal";

/** Smooth section reveals on scroll; above-the-fold sections animate on load (amount: 0). */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <PageTransition>
      <AutoScrollReveal>{children}</AutoScrollReveal>
    </PageTransition>
  );
}
