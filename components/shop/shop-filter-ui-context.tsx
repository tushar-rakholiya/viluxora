"use client";

import { createContext, useContext, type ReactNode } from "react";

const ShopFilterUiContext = createContext<ReactNode>(null);

export function ShopFilterUiProvider({
  mobileTrigger,
  children,
}: {
  mobileTrigger: ReactNode;
  children: ReactNode;
}) {
  return (
    <ShopFilterUiContext.Provider value={mobileTrigger}>{children}</ShopFilterUiContext.Provider>
  );
}

export function useShopFilterMobileTrigger() {
  return useContext(ShopFilterUiContext);
}
