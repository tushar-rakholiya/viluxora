import type { ProductCardProduct } from "@/components/shop/ProductCard";
import type { ClientProduct } from "@/lib/serialize";
import { defaultNailSelections } from "@/lib/product-default-variants";

export function clientProductToCard(p: ClientProduct): ProductCardProduct {
  const d = defaultNailSelections(p);
  return {
    _id: p._id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    images: p.images,
    badge: p.badge || undefined,
    defaultNailShape: d.nailShape,
    defaultNailSize: d.nailSize,
  };
}
