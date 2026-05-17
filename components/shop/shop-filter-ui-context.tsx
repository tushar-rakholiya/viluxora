"use client";

import { createContext, useContext, type ReactNode } from "react";

export type ShopFilterMobileUi = {
  toolbar: ReactNode;
  closeDrawer: () => void;
};

const ShopFilterMobileContext = createContext<ShopFilterMobileUi | null>(null);

export function ShopFilterMobileProvider({
  value,
  children,
}: {
  value: ShopFilterMobileUi;
  children: ReactNode;
}) {
  return (
    <ShopFilterMobileContext.Provider value={value}>{children}</ShopFilterMobileContext.Provider>
  );
}

export function useShopFilterMobileUi() {
  return useContext(ShopFilterMobileContext);
}

export function useShopFilterMobileToolbar() {
  return useContext(ShopFilterMobileContext)?.toolbar ?? null;
}

export function useShopFilterDrawerClose() {
  const ctx = useContext(ShopFilterMobileContext);
  return ctx?.closeDrawer;
}

/** @deprecated use useShopFilterMobileToolbar */
export function useShopFilterMobileTrigger() {
  return useShopFilterMobileToolbar();
}
