import type { Order as PrismaOrder, OrderItem, Product } from "@prisma/client";
import { normalizeProductImages } from "@/lib/product-images";

/** Client payloads historically used `_id` (Mongo). Keep compatibility. */
export function productToClient(p: Product) {
  const images = normalizeProductImages(p.images);
  const colorSlugs = (p.colorSlugs as unknown as string[]) ?? [];
  const occasionSlugs = (p.occasionSlugs as unknown as string[]) ?? [];
  const keywordSlugs = (p.keywordSlugs as unknown as string[]) ?? [];
  const typeSlugs = (p.typeSlugs as unknown as string[]) ?? [];
  const enabledShapes = (p.enabledShapes as unknown as string[]) ?? [];
  const enabledSizes = (p.enabledSizes as unknown as string[]) ?? [];
  const excludedShapeSlugs =
    ((p as Product & { excludedShapeSlugs?: unknown }).excludedShapeSlugs as string[] | undefined) ?? [];
  const excludedSizeSlugs =
    ((p as Product & { excludedSizeSlugs?: unknown }).excludedSizeSlugs as string[] | undefined) ?? [];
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
    keywordSlugs,
    typeSlugs,
    enabledShapes,
    enabledSizes,
    excludedShapeSlugs,
    excludedSizeSlugs,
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
    id: o.id,
    _id: o.id,
    orderNumber: o.orderNumber ?? undefined,
    userId: o.userId ?? undefined,
    email: o.email ?? undefined,
    totalAmount: o.totalAmount,
    paymentStatus: o.paymentStatus,
    orderStatus: o.orderStatus,
    shippingAddress,
    razorpayOrderId: o.razorpayOrderId ?? undefined,
    razorpayPaymentId: o.razorpayPaymentId ?? undefined,
    shippingId: o.shippingId ?? undefined,
    trackingUrl: o.trackingUrl ?? undefined,
    shiprocketOrderId: o.shiprocketOrderId ?? undefined,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    confirmationEmailSentAt: o.confirmationEmailSentAt?.toISOString() ?? null,
    shiprocketBookingEmailSentAt: o.shiprocketBookingEmailSentAt?.toISOString() ?? null,
    shippedEmailSentAt: o.shippedEmailSentAt?.toISOString() ?? null,
    items: o.items.map((i) => ({
      productId: i.productId ?? undefined,
      name: i.name,
      quantity: i.quantity,
      price: i.price,
      image: i.image ?? undefined,
      nailShape: i.nailShape ?? undefined,
      nailSize: i.nailSize ?? undefined,
    })),
  };
}
