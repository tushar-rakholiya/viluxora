"use client";

import { usePathname } from "next/navigation";
import { PageTransition } from "@/components/motion/PageTransition";
import { AutoScrollReveal } from "@/components/layout/AutoScrollReveal";

/** Only catalog grids use scroll-reveal; other pages must paint on first load (mobile). */
const SCROLL_REVEAL_ROUTES = /^\/(shop|collections(\/|$)|product\/)/;

export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const useScrollReveal = SCROLL_REVEAL_ROUTES.test(pathname);

  return (
    <PageTransition>
      {useScrollReveal ? <AutoScrollReveal>{children}</AutoScrollReveal> : children}
    </PageTransition>
  );
}
