import dynamic from "next/dynamic";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/home/Footer";
import { SocialDock } from "@/components/layout/SocialDock";
import { ScrollToTopOnRouteChange } from "@/components/layout/ScrollToTopOnRouteChange";
import { AutoScrollReveal } from "@/components/layout/AutoScrollReveal";
import { ConditionalBreadcrumbs } from "@/components/layout/ConditionalBreadcrumbs";
import { ScrollProgress } from "@/components/layout/ScrollProgress";

const CartDrawer = dynamic(
  () => import("@/components/cart/CartDrawer").then((m) => ({ default: m.CartDrawer })),
  { ssr: false },
);

const ProductQuickView = dynamic(
  () => import("@/components/shop/ProductQuickView").then((m) => ({ default: m.ProductQuickView })),
  { ssr: false },
);

/** All routes under `app/(site)/` share this shell: header, main, full footer (same as home), overlays. */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <ScrollProgress />
      <ScrollToTopOnRouteChange />
      <Header />
      <main className="flex-1">
        <ConditionalBreadcrumbs />
        <div className="pt-1 sm:pt-2">
          <AutoScrollReveal>{children}</AutoScrollReveal>
        </div>
      </main>
      <Footer />
      <CartDrawer />
      <ProductQuickView />
      <SocialDock />
    </div>
  );
}
