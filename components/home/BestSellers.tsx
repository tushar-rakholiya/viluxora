import { ProductGrid } from "@/components/home/ProductGrid";
import type { ProductCardProduct } from "@/components/shop/ProductCard";

export function BestSellers({ products }: { products: ProductCardProduct[] }) {
  return (
    <ProductGrid
      id="bestsellers"
      title="Most Loved Designs"
      subtitle="Trending finishes our clients reorder first."
      products={products}
    />
  );
}
