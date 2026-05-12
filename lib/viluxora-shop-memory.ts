/** Cart lines — must match `context/cart-context.tsx` usage. */
export const VILUXORA_CART_STORAGE_KEY = "viluxora-cart";

/** Recently viewed products on PDP — must match `ProductDetailClient`. */
export const VILUXORA_RECENT_VIEW_STORAGE_KEY = "viluxora-recent-view";

export function clearRecentViewedStorage(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(VILUXORA_RECENT_VIEW_STORAGE_KEY);
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new Event("viluxora-recent-viewed"));
}
