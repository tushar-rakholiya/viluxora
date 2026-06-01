"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type AdminSearchContextValue = {
  query: string;
  setQuery: (q: string) => void;
};

const AdminSearchContext = createContext<AdminSearchContextValue | null>(null);

export function AdminSearchProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  const value = useMemo(() => ({ query, setQuery }), [query]);
  return <AdminSearchContext.Provider value={value}>{children}</AdminSearchContext.Provider>;
}

export function useAdminSearchQuery() {
  return useContext(AdminSearchContext)?.query ?? "";
}

export function useAdminSearch() {
  const ctx = useContext(AdminSearchContext);
  if (!ctx) {
    return { query: "", setQuery: () => {} };
  }
  return ctx;
}

/** Filter list rows by global admin search (name, slug, etc.). */
export function filterByAdminSearch<T>(
  items: T[],
  query: string,
  getFields: (item: T) => (string | undefined | null)[],
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) =>
    getFields(item).some((f) => (f ?? "").toLowerCase().includes(q)),
  );
}
