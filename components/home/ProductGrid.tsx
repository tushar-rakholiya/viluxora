"use client";

import { ProductCard, type ProductCardProduct } from "@/components/shop/ProductCard";
import { ProductCardRevealProvider } from "@/components/shop/product-card-reveal-context";
import { ScrollRevealList } from "@/components/motion/ScrollReveal";
import { WHATSAPP_DISPLAY, WHATSAPP_E164 } from "@/lib/site";

export function ProductGrid({
  title,
  subtitle,
  products,
  id,
}: {
  title: string;
  subtitle?: string;
  products: ProductCardProduct[];
  id?: string;
}) {
  const list = products.map((p) => ({
    ...p,
    _id: String(p._id),
  }));

  return (
    <section
      id={id}
      className="scroll-mt-24 py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#3f3558]">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-2 text-[#534a68]/85">{subtitle}</p>
          ) : null}
        </div>
        {list.length === 0 ? (
          <p className="mt-10 rounded-3xl border border-dashed border-white/55 bg-white/40 p-10 text-center text-[#534a68]/85 shadow-lg shadow-violet-900/8 backdrop-blur-md">
            New collections are on the way. Visit the shop or contact us on WhatsApp at{" "}
            <a href={`tel:+${WHATSAPP_E164}`} className="text-[#FF3E6C] underline">
              {WHATSAPP_DISPLAY}
            </a>
            .
          </p>
        ) : (
          <div className="mt-10 rounded-[1.75rem] bg-[#fdf6f7] p-6 sm:p-8">
            <ProductCardRevealProvider>
              <ScrollRevealList className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3" staggerChildren={0.1}>
                {list.map((p) => (
                  <div key={p._id} className="min-w-0">
                    <ProductCard product={p} />
                  </div>
                ))}
              </ScrollRevealList>
            </ProductCardRevealProvider>
          </div>
        )}
      </div>
    </section>
  );
}
