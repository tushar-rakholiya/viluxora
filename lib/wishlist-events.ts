/** Dispatched when wishlist mutates so {@link WishlistCount} can refresh (optionally with a known count). */
export const WISHLIST_CHANGED_EVENT = "viluxora-wishlist-changed";

/** Fired after a product is saved to wishlist — header heart icon pulse. */
export const WISHLIST_ITEM_ADDED_EVENT = "viluxora-wishlist-item-added";

export type WishlistChangedDetail = { count?: number };

export function dispatchWishlistChanged(detail?: WishlistChangedDetail) {
  if (detail && typeof detail.count === "number") {
    window.dispatchEvent(new CustomEvent(WISHLIST_CHANGED_EVENT, { detail }));
  } else {
    window.dispatchEvent(new Event(WISHLIST_CHANGED_EVENT));
  }
}

export function dispatchWishlistItemAdded() {
  window.dispatchEvent(new CustomEvent(WISHLIST_ITEM_ADDED_EVENT));
}
