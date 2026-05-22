"use client";

import { usePathname } from "next/navigation";
import { PageTransition } from "@/components/motion/PageTransition";
import { AutoScrollReveal } from "@/components/layout/AutoScrollReveal";

/** Home: no scroll-reveal wrappers (sections visible on first paint). Other routes: staggered reveal. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <PageTransition>
      {isHome ? children : <AutoScrollReveal>{children}</AutoScrollReveal>}
    </PageTransition>
  );
}
