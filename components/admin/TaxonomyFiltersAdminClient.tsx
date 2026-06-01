"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";
import { GlassPanel } from "@/components/ui/GlassPanel";

export type TaxonomyRow = {
  _id: string;
  name: string;
  slug: string;
  sortOrder: number;
};

async function readJson<T>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text.trim()) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export function TaxonomyFiltersAdminClient({
  initialRows,
  apiBase,
  listKey,
  singular,
  addLabel,
  productsHint,
}: {
  initialRows: TaxonomyRow[];
  apiBase: string;
  listKey: string;
  singular: string;
  addLabel: string;
  productsHint: string;
}) {
  const [rows, setRows] = useState<TaxonomyRow[]>(initialRows);
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const adminQ = useAdminSearchQuery();
  const sorted = useMemo(() => {
    const filtered = filterByAdminSearch(rows, adminQ, (r) => [r.name, r.slug]);
    return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }, [rows, adminQ]);

  async function addRow(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy("add");
    try {
      const res = await fetch(apiBase, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), sortOrder }),
      });
      const data = await readJson<Record<string, unknown>>(res);
      if (!res.ok) {
        setErr(typeof data?.error === "string" ? data.error : JSON.stringify(data?.error ?? "Failed"));
        return;
      }
      const row = data?.[singular] as TaxonomyRow & { id?: string } | undefined;
      if (row) {
        setRows((r) => [...r, { ...row, _id: String(row._id ?? row.id ?? "") }]);
        setName("");
        setSortOrder(0);
      }
    } finally {
      setBusy(null);
    }
  }

  async function patch(id: string, patch: Partial<Pick<TaxonomyRow, "name" | "slug" | "sortOrder">>) {
    setErr(null);
    setBusy(id);
    try {
      const res = await fetch(`${apiBase}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await readJson<Record<string, unknown>>(res);
      if (!res.ok) {
        setErr(JSON.stringify(data?.error ?? "Failed"));
        return;
      }
      const row = data?.[singular] as TaxonomyRow & { id?: string } | undefined;
      if (row) {
        const oid = String(row._id ?? row.id ?? "");
        setRows((prev) => prev.map((x) => (x._id === id ? { ...x, ...row, _id: oid } : x)));
      }
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    if (!confirm(`Remove this ${singular}? Products keep existing tags until you edit them.`)) return;
    setErr(null);
    setBusy(id);
    try {
      const res = await fetch(`${apiBase}/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await readJson<{ error?: unknown }>(res);
        setErr(JSON.stringify(data?.error ?? "Failed"));
        return;
      }
      setRows((prev) => prev.filter((x) => x._id !== id));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-8 space-y-8">
      {err ? <p className="text-sm text-red-400">{err}</p> : null}

      <GlassPanel className="border-white/15 p-4">
        <form onSubmit={addRow} className="flex flex-wrap items-end gap-4">
          <label className="text-sm text-white/80">
            Name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block min-w-[180px] rounded-xl border border-white/20 bg-black/20 px-3 py-2 text-white"
              placeholder="Any label or number"
            />
          </label>
          <label className="text-sm text-white/80">
            Sort
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              className="mt-1 block w-24 rounded-xl border border-white/20 bg-black/20 px-3 py-2 text-white"
            />
          </label>
          <button
            type="submit"
            disabled={busy === "add"}
            className="rounded-xl bg-[#B76E79]/90 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {addLabel}
          </button>
        </form>
      </GlassPanel>

      <GlassPanel className="border-white/15 p-4">
        <p className="text-sm text-white/70">{productsHint}</p>
        <p className="mt-2 text-sm text-white/55">
          Listed under <span className="font-mono text-white/70">{listKey}</span> in shop filters. Shoppers can
          search by name in the shop search box.
        </p>
        <ul className="mt-4 space-y-2">
          {sorted.map((o) => (
            <li
              key={o._id}
              className="flex flex-wrap items-center gap-2 rounded-xl border border-white/15 bg-black/20 px-3 py-2 text-sm"
            >
              <input
                defaultValue={o.name}
                onBlur={(e) => {
                  const v = e.target.value.trim();
                  if (v && v !== o.name) patch(o._id, { name: v });
                }}
                className="min-w-[120px] flex-1 rounded-lg border border-white/20 bg-black/30 px-2 py-1 text-white"
              />
              <span className="text-white/45">/</span>
              <input
                defaultValue={o.slug}
                onBlur={(e) => {
                  const v = e.target.value.trim();
                  if (v && v !== o.slug) patch(o._id, { slug: v });
                }}
                className="w-40 rounded-lg border border-white/20 bg-black/30 px-2 py-1 font-mono text-xs text-white/90"
              />
              <input
                type="number"
                defaultValue={o.sortOrder}
                onBlur={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v !== o.sortOrder) patch(o._id, { sortOrder: v });
                }}
                className="w-16 rounded-lg border border-white/20 bg-black/30 px-2 py-1 text-white"
              />
              <button
                type="button"
                onClick={() => remove(o._id)}
                disabled={busy === o._id}
                className="rounded-lg border border-white/25 px-2 py-1 text-xs text-white/80 hover:bg-white/10 disabled:opacity-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-white/50">
          Tag products under{" "}
          <Link href="/admin/products" className="underline">
            Products
          </Link>
          .
        </p>
      </GlassPanel>
    </div>
  );
}
