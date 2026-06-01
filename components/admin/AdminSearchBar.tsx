"use client";

import { useAdminSearch } from "@/components/admin/admin-search-context";

export function AdminSearchBar() {
  const { query, setQuery } = useAdminSearch();

  return (
    <div className="border-b border-white/10 bg-black/80 px-4 py-3 sm:px-8">
      <label htmlFor="admin-global-search" className="sr-only">
        Search products and items by name
      </label>
      <div className="relative mx-auto max-w-2xl">
        <span
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
          aria-hidden
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3-3" />
          </svg>
        </span>
        <input
          id="admin-global-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products & items by name…"
          className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-2.5 pl-11 pr-10 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-[#FF3E6C]/50 focus:ring-2 focus:ring-[#FF3E6C]/25"
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-0.5 text-xs text-white/55 transition hover:bg-white/10 hover:text-white"
            aria-label="Clear search"
          >
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );
}
