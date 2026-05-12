"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type Ctx = { open: boolean; setOpen: (v: boolean) => void; toggle: () => void };

const CartUiContext = createContext<Ctx | null>(null);

export function CartUiProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const value = useMemo(
    () => ({
      open,
      setOpen,
      toggle: () => setOpen((o) => !o),
    }),
    [open]
  );
  return <CartUiContext.Provider value={value}>{children}</CartUiContext.Provider>;
}

export function useCartUi() {
  const c = useContext(CartUiContext);
  if (!c) throw new Error("useCartUi needs CartUiProvider");
  return c;
}
