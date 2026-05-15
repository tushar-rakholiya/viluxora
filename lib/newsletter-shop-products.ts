import { prisma } from "@/lib/prisma";
import { getSiteBaseUrl } from "@/lib/site-url";

export type NewsletterShopProduct = {
  name: string;
  slug: string;
  price: number;
  imageUrl?: string;
};

const MAX_PRODUCTS = 6;

function absoluteImage(siteUrl: string, image: string | undefined): string | undefined {
  if (!image?.trim()) return undefined;
  const src = image.trim();
  if (src.startsWith("http://") || src.startsWith("https://")) return src;
  const base = siteUrl.replace(/\/+$/, "");
  return src.startsWith("/") ? `${base}${src}` : `${base}/${src}`;
}

/** In-stock products from the shop catalogue for newsletter welcome emails. */
export async function getNewsletterShopProducts(): Promise<NewsletterShopProduct[]> {
  const siteUrl = getSiteBaseUrl();
  const rows = await prisma.product.findMany({
    where: { stock: { gt: 0 } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: MAX_PRODUCTS,
    select: { name: true, slug: true, price: true, images: true },
  });

  return rows.map((p) => {
    const imgs = (p.images as unknown as string[]) ?? [];
    return {
      name: p.name,
      slug: p.slug,
      price: p.price,
      imageUrl: absoluteImage(siteUrl, imgs[0]),
    };
  });
}
