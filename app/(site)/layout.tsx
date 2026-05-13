import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/home/Footer";
import { SocialDock } from "@/components/layout/SocialDock";
import { ScrollToTopOnRouteChange } from "@/components/layout/ScrollToTopOnRouteChange";
import { AutoScrollReveal } from "@/components/layout/AutoScrollReveal";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ConditionalBreadcrumbs } from "@/components/layout/ConditionalBreadcrumbs";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { SiteDynamicOverlays } from "@/components/layout/SiteDynamicOverlays";
import { AmbientLuxuryBackdrop } from "@/components/layout/AmbientLuxuryBackdrop";
import { SitePreloader } from "@/components/layout/SitePreloader";

/** All routes under `app/(site)/` share this shell: header, main, full footer (same as home), overlays. */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AmbientLuxuryBackdrop />
      <div className="relative z-[1] flex min-h-dvh flex-col bg-white">
        <ScrollProgress />
        <ScrollToTopOnRouteChange />
        <Header />
        <main className="relative flex-1">
          <ConditionalBreadcrumbs />
          <div className="pt-1 sm:pt-2">
            <AutoScrollReveal>{children}</AutoScrollReveal>
          </div>
        </main>
        <ScrollReveal as="div" className="block w-full" amount={0.08}>
          <Footer />
        </ScrollReveal>
        <SiteDynamicOverlays />
        <SocialDock />
      </div>
      <SitePreloader />
    </>
  );
}
