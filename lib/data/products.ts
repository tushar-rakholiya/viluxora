import { unstable_noStore } from "next/cache";
import { prisma } from "@/lib/prisma";
import { productToClient, type ClientProduct } from "@/lib/serialize";

export async function getFeaturedProducts(limit = 8) {
  try {
    const featured = await prisma.product.findMany({
      where: { featured: true },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    if (featured.length >= limit) {
      return featured.map(productToClient);
    }
    const rest = await prisma.product.findMany({
      where: { featured: false },
      orderBy: { createdAt: "desc" },
      take: limit - featured.length,
    });
    return [...featured, ...rest].slice(0, limit).map(productToClient);
  } catch {
    return [];
  }
}

/** Homepage “Best sellers” strip — only products ticked in Admin → Best sellers (home). */
export async function getHomeBestSellerProducts(limit = 24): Promise<ClientProduct[]> {
  unstable_noStore();
  try {
    const idRows = await prisma.product.findMany({
      where: { bestSeller: true },
      orderBy: { updatedAt: "desc" },
      take: limit,
      select: { id: true },
    });

    const out: ClientProduct[] = [];
    for (const { id } of idRows) {
      try {
        const p = await prisma.product.findUnique({ where: { id } });
        if (p) out.push(productToClient(p));
      } catch {
        // One bad JSON row used to fail the whole findMany; skip unreadable rows.
      }
    }
    return out;
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string) {
  try {
    const p = await prisma.product.findUnique({ where: { slug } });
    return p ? productToClient(p) : null;
  } catch {
    return null;
  }
}
