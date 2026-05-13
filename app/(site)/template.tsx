"use client";

import { PageTransition } from "@/components/motion/PageTransition";

/** Remounts per navigation; wraps page content with shared premium route transitions. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
