"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type { ClientProduct } from "@/lib/serialize";

export type QuickViewPreview = {
  slug: string;
  name: string;
  price: number;
  images: string[];
};

type Ctx = {
  slug: string | null;
  preview: QuickViewPreview | null;
  getCached: (slug: string) => ClientProduct | undefined;
  setCached: (slug: string, product: ClientProduct) => void;
  open: (slug: string, preview?: Omit<QuickViewPreview, "slug">) => void;
  close: () => void;
};

const QuickViewContext = createContext<Ctx | null>(null);

export function QuickViewProvider({ children }: { children: ReactNode }) {
  const [slug, setSlug] = useState<string | null>(null);
  const [preview, setPreview] = useState<QuickViewPreview | null>(null);
  const cacheRef = useRef<Map<string, ClientProduct>>(new Map());

  const getCached = useCallback((s: string) => cacheRef.current.get(s), []);
  const setCached = useCallback((s: string, p: ClientProduct) => cacheRef.current.set(s, p), []);

  const open = useCallback((s: string, p?: Omit<QuickViewPreview, "slug">) => {
    setSlug(s);
    setPreview(p ? { slug: s, ...p } : null);
  }, []);

  const close = useCallback(() => {
    setSlug(null);
    setPreview(null);
  }, []);

  const value = useMemo(
    () => ({ slug, preview, getCached, setCached, open, close }),
    [slug, preview, getCached, setCached, open, close]
  );

  return <QuickViewContext.Provider value={value}>{children}</QuickViewContext.Provider>;
}

export function useQuickView() {
  const c = useContext(QuickViewContext);
  if (!c) throw new Error("useQuickView requires QuickViewProvider");
  return c;
}
