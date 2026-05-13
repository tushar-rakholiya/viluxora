import type { Order as PrismaOrder, OrderItem, Product } from "@prisma/client";

/** Client payloads historically used `_id` (Mongo). Keep compatibility. */
export function productToClient(p: Product) {
  const images = (p.images as unknown as string[]) ?? [];
  const colorSlugs = (p.colorSlugs as unknown as string[]) ?? [];
  const occasionSlugs = (p.occasionSlugs as unknown as string[]) ?? [];
  const enabledShapes = (p.enabledShapes as unknown as string[]) ?? [];
  const enabledSizes = (p.enabledSizes as unknown as string[]) ?? [];
  const extraShapes = (p.extraShapes as unknown as string[]) ?? [];
  const extraSizes = (p.extraSizes as unknown as string[]) ?? [];
  const relatedProductIds = (p.relatedProductIds as unknown as string[]) ?? [];
  const featureLabels = (p.featureLabels as unknown as string[]) ?? [];
  const { stock, ...rest } = p;
  void stock;
  return {
    ...rest,
    _id: p.id,
    images,
    colorSlugs,
    occasionSlugs,
    enabledShapes,
    enabledSizes,
    extraShapes,
    extraSizes,
    relatedProductIds,
    featureLabels,
    saleEndsAt: p.saleEndsAt ? p.saleEndsAt.toISOString() : null,
  };
}

export type ClientProduct = ReturnType<typeof productToClient>;

export function orderToClient(o: PrismaOrder & { items: OrderItem[] }) {
  const shippingAddress = o.shippingAddress as Record<string, unknown>;
  return {
    ...o,
    _id: o.id,
    userId: o.userId ?? undefined,
    shippingAddress,
    items: o.items.map((i) => ({
      productId: i.productId,
      name: i.name,
      quantity: i.quantity,
      price: i.price,
      image: i.image ?? undefined,
      nailShape: i.nailShape ?? undefined,
      nailSize: i.nailSize ?? undefined,
    })),
  };
}
