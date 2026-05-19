import type { CartLine } from "@/context/cart-context";

export async function pruneCartLinesToExistingProducts(lines: CartLine[]): Promise<CartLine[]> {
  if (lines.length === 0) return lines;
  const productIds = [...new Set(lines.map((l) => l.productId))];
  try {
    const res = await fetch("/api/products/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productIds }),
    });
    if (!res.ok) return lines;
    const data = (await res.json()) as { validProductIds?: string[] };
    const valid = new Set(data.validProductIds ?? []);
    return lines.filter((l) => valid.has(l.productId));
  } catch {
    return lines;
  }
}
