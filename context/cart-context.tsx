"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getCartLineKey } from "@/lib/cart-line-key";
import { pruneCartLinesToExistingProducts } from "@/lib/prune-cart-lines";
import { VILUXORA_CART_STORAGE_KEY } from "@/lib/viluxora-shop-memory";

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  nailShape?: string;
  nailSize?: string;
};

type CartContextValue = {
  items: CartLine[];
  addItem: (line: Omit<CartLine, "quantity"> & { quantity?: number }) => void;
  removeItem: (lineKey: string) => void;
  setQuantity: (lineKey: string, quantity: number) => void;
  clear: () => void;
  total: number;
  count: number;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = VILUXORA_CART_STORAGE_KEY;

function normalizeLine(raw: Partial<CartLine> & { productId: string }): CartLine {
  return {
    productId: raw.productId,
    slug: raw.slug ?? "",
    name: raw.name ?? "",
    price: Number(raw.price) || 0,
    image: raw.image ?? "",
    quantity: Math.max(1, Number(raw.quantity) || 1),
    nailShape: raw.nailShape?.trim() || undefined,
    nailSize: raw.nailSize?.trim() || undefined,
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        let lines: CartLine[] = [];
        if (raw && raw.trim()) {
          const parsed = JSON.parse(raw) as Partial<CartLine>[];
          lines = parsed.map((p) => normalizeLine(p as CartLine));
        }
        const pruned = await pruneCartLinesToExistingProducts(lines);
        if (!cancelled) setItems(pruned);
      } catch {
        /* ignore */
      }
      if (!cancelled) setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    async function pruneFromStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw?.trim()) return;
        const parsed = JSON.parse(raw) as Partial<CartLine>[];
        const lines = parsed.map((p) => normalizeLine(p as CartLine));
        const pruned = await pruneCartLinesToExistingProducts(lines);
        setItems((prev) => (JSON.stringify(prev) === JSON.stringify(pruned) ? prev : pruned));
      } catch {
        /* ignore */
      }
    }
    function onFocus() {
      void pruneFromStorage();
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("viluxora-cart-changed"));
  }, [items, hydrated]);

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key !== STORAGE_KEY) return;
      try {
        const raw = e.newValue;
        if (!raw || !raw.trim()) {
          setItems([]);
          return;
        }
        const parsed = JSON.parse(raw) as Partial<CartLine>[];
        setItems(parsed.map((p) => normalizeLine(p as CartLine)));
      } catch {
        // ignore
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    function onCartSync() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed =
          raw && raw.trim()
            ? (JSON.parse(raw) as Partial<CartLine>[]).map((p) => normalizeLine(p as CartLine))
            : [];
        setItems((prev) => (JSON.stringify(prev) === JSON.stringify(parsed) ? prev : parsed));
      } catch {
        /* ignore */
      }
    }
    window.addEventListener("viluxora-cart-changed", onCartSync);
    return () => window.removeEventListener("viluxora-cart-changed", onCartSync);
  }, [hydrated]);

  const addItem = useCallback(
    (line: Omit<CartLine, "quantity"> & { quantity?: number }) => {
      const qty = Math.max(1, Number(line.quantity ?? 1) || 1);
      const key = getCartLineKey(line);
      setItems((prev) => {
        const i = prev.findIndex((p) => getCartLineKey(p) === key);
        if (i === -1) {
          return [
            ...prev,
            {
              ...line,
              quantity: qty,
              nailShape: line.nailShape?.trim() || undefined,
              nailSize: line.nailSize?.trim() || undefined,
            },
          ];
        }
        const next = [...prev];
        next[i] = {
          ...next[i],
          quantity: Math.max(1, Number(next[i].quantity) || 1) + qty,
        };
        return next;
      });
      if (typeof window !== "undefined") {
        queueMicrotask(() => window.dispatchEvent(new CustomEvent("viluxora-cart-item-added")));
      }
    },
    []
  );

  const removeItem = useCallback((lineKey: string) => {
    setItems((prev) => prev.filter((p) => getCartLineKey(p) !== lineKey));
  }, []);

  const setQuantity = useCallback((lineKey: string, quantity: number) => {
    if (quantity < 1) {
      setItems((prev) => prev.filter((p) => getCartLineKey(p) !== lineKey));
      return;
    }
    setItems((prev) =>
      prev.map((p) => (getCartLineKey(p) === lineKey ? { ...p, quantity } : p))
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const total = useMemo(
    () => items.reduce((s, i) => s + i.price * i.quantity, 0),
    [items]
  );

  const count = useMemo(
    () => items.reduce((s, i) => s + i.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      addItem,
      removeItem,
      setQuantity,
      clear,
      total,
      count,
    }),
    [items, addItem, removeItem, setQuantity, clear, total, count]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
