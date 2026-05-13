export type ShopGridView = {
  layout: "grid" | "list";
  cols: "2" | "3" | "4" | "5";
};

const KEY = "vx-shop-grid-view";

function normalize(v: Partial<ShopGridView> | null): ShopGridView | null {
  if (!v) return null;
  const layout = v.layout === "list" ? "list" : "grid";
  const c = v.cols;
  const cols = c === "2" || c === "4" || c === "5" ? c : "3";
  return { layout, cols };
}

export function readShopGridView(): ShopGridView | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    return normalize(JSON.parse(raw) as Partial<ShopGridView>);
  } catch {
    return null;
  }
}

export function writeShopGridView(v: ShopGridView) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    /* quota / private mode */
  }
}
