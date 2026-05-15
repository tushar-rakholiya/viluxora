"use client";

import { PageTransition } from "@/components/motion/PageTransition";
import { AutoScrollReveal } from "@/components/layout/AutoScrollReveal";

/** Remounts per navigation; page transition + per-section scroll reveal. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <PageTransition>
      <AutoScrollReveal>{children}</AutoScrollReveal>
    </PageTransition>
  );
}
