"use client";

import { SessionProvider } from "next-auth/react";
import { CartProvider } from "@/context/cart-context";
import { CartUiProvider } from "@/context/cart-ui-context";
import { QuickViewProvider } from "@/context/quick-view-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartProvider>
        <CartUiProvider>
          <QuickViewProvider>{children}</QuickViewProvider>
        </CartUiProvider>
      </CartProvider>
    </SessionProvider>
  );
}
