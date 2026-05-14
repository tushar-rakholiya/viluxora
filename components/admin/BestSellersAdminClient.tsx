"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { formatInr } from "@/lib/format";

export type BestSellerRow = {
  id: string;
  name: string;
  slug: string;
  price: number;
  bestSeller: boolean;
};

export function BestSellersAdminClient({ initial }: { initial: BestSellerRow[] }) {
  const [rows, setRows] = useState<BestSellerRow[]>(initial);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<Set<string>>(() => {
    const s = new Set<string>();
    for (const r of initial) {
      if (r.bestSeller) s.add(r.id);
    }
    return s;
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedCount = selected.size;

  const filteredRows = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) => r.name.toLowerCase().includes(q) || r.slug.toLowerCase().includes(q)
    );
  }, [rows, filter]);

  const toggle = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setMessage(null);
    setError(null);
  }, []);

  const selectAllOnPage = useCallback(() => {
    setSelected(new Set(rows.map((r) => r.id)));
  }, [rows]);

  const clearAll = useCallback(() => {
    setSelected(new Set());
  }, []);

  const dirty = useMemo(() => {
    for (const r of rows) {
      const want = selected.has(r.id);
      if (want !== r.bestSeller) return true;
    }
    return false;
  }, [rows, selected]);

  async function save() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const productIds = [...selected];
      const res = await fetch("/api/admin/best-sellers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: unknown; ok?: boolean };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Save failed");
        return;
      }
      setRows((prev) =>
        prev.map((r) => ({
          ...r,
          bestSeller: selected.has(r.id),
        }))
      );
      setMessage(`Saved. The home page Best seller section will list ${productIds.length} product(s).`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm text-white/65">
          <strong className="text-white">All products</strong> are listed below. Tick one or many rows (or click a
          row), then <strong className="text-white">Save</strong> — those products show on the website home page in
          the <strong className="text-white">Best seller</strong> section. Untick to remove from the home strip.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={selectAllOnPage}
            className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-xs font-medium text-white/90 hover:bg-white/10"
          >
            Select all
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-xs font-medium text-white/90 hover:bg-white/10"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving || !dirty}
            className="rounded-lg bg-gradient-to-r from-[#B76E79] to-[#c98d96] px-5 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Saving…" : `Save (${selectedCount} selected)`}
          </button>
        </div>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-300/95">{message}</p> : null}

      {rows.length > 0 ? (
        <div className="max-w-md">
          <label className="block text-xs font-medium uppercase tracking-wide text-white/50" htmlFor="best-seller-filter">
            Search products
          </label>
          <input
            id="best-seller-filter"
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by name or slug…"
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-pink-400/50 focus:outline-none focus:ring-1 focus:ring-pink-400/30"
          />
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[640px] text-left text-sm text-white">
          <thead className="border-b border-white/15 bg-white/[0.07] text-xs uppercase tracking-wide text-white/75">
            <tr>
              <th className="w-12 px-3 py-3">Pick</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-white/50">
                  No products yet.{" "}
                  <Link href="/admin/products/new" className="text-pink-300 underline hover:text-pink-200">
                    Add a product
                  </Link>
                  .
                </td>
              </tr>
            ) : filteredRows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-white/50">
                  No products match “{filter.trim()}”. Clear the search box to see all.
                </td>
              </tr>
            ) : (
              filteredRows.map((p) => (
                <tr
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => toggle(p.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggle(p.id);
                    }
                  }}
                  className={`cursor-pointer border-b border-white/5 transition hover:bg-white/[0.06] ${
                    selected.has(p.id) ? "bg-pink-500/10" : ""
                  }`}
                >
                  <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected.has(p.id)}
                      onChange={() => toggle(p.id)}
                      className="h-4 w-4 rounded border-white/30 bg-black text-[#FF3E6C] focus:ring-[#FF3E6C]/40"
                      aria-label={`Best seller: ${p.name}`}
                    />
                  </td>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 tabular-nums text-white/85">{formatInr(p.price)}</td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="text-pink-300 hover:text-pink-200 hover:underline"
                    >
                      Edit product
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
