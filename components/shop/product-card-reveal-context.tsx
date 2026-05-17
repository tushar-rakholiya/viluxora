"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

type Ctx = {
  activeId: string | null;
  reveal: (id: string) => void;
  hide: () => void;
};

const ProductCardRevealContext = createContext<Ctx | null>(null);

/** One product card shows overlay actions at a time (mobile shop grids). */
export function ProductCardRevealProvider({ children }: { children: React.ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const reveal = useCallback((id: string) => setActiveId(id), []);
  const hide = useCallback(() => setActiveId(null), []);
  const value = useMemo(() => ({ activeId, reveal, hide }), [activeId, reveal, hide]);
  return (
    <ProductCardRevealContext.Provider value={value}>{children}</ProductCardRevealContext.Provider>
  );
}

export function useProductCardReveal() {
  return useContext(ProductCardRevealContext);
}
