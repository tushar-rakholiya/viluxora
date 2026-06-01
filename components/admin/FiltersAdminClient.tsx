"use client";

import { useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";
import { GlassPanel } from "@/components/ui/GlassPanel";

export type AdminColorRow = {
  _id: string;
  name: string;
  slug: string;
  hex: string;
  sortOrder: number;
  active: boolean;
};

function rowKey(r: AdminColorRow & { id?: string }, idx: number) {
  return r._id || r.id || `row-${idx}`;
}

async function readJson<T>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text.trim()) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export function FiltersAdminClient({ initialColors }: { initialColors: AdminColorRow[] }) {
  const [rows, setRows] = useState<AdminColorRow[]>(initialColors);
  const [name, setName] = useState("");
  const [hex, setHex] = useState("#E8A0B0");
  const [sortOrder, setSortOrder] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const adminQ = useAdminSearchQuery();
  const sorted = useMemo(() => {
    const filtered = filterByAdminSearch(rows, adminQ, (r) => [r.name, r.slug]);
    return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }, [rows, adminQ]);

  async function addColor(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy("add");
    try {
      const res = await fetch("/api/color-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), hex, sortOrder, active: true }),
      });
      const data = await readJson<{ color?: AdminColorRow & { id?: string; _id?: unknown }; error?: unknown }>(res);
      if (!res.ok) {
        setErr(JSON.stringify(data?.error ?? "Failed"));
        return;
      }
      if (data?.color) {
        const c = data.color;
        const id = String(c._id ?? c.id ?? "");
        setRows((r) => [
          ...r,
          {
            ...c,
            _id: id,
          },
        ]);
        setName("");
        setSortOrder(0);
      }
    } finally {
      setBusy(null);
    }
  }

  async function patch(id: string, patch: Partial<AdminColorRow>) {
    setErr(null);
    setBusy(id);
    try {
      const res = await fetch(`/api/color-options/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await readJson<{ color?: AdminColorRow & { id?: string; _id?: unknown }; error?: unknown }>(res);
      if (!res.ok) {
        setErr(JSON.stringify(data?.error ?? "Failed"));
        return;
      }
      if (data?.color) {
        const c = data.color;
        const cid = String(c._id ?? c.id ?? "");
        setRows((prev) =>
          prev.map((x) =>
            x._id === id
              ? {
                  ...x,
                  ...c,
                  _id: cid,
                }
              : x
          )
        );
      }
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    if (!confirm("Remove this colour from the filter list? Products keep existing slug values until you edit them.")) return;
    setErr(null);
    setBusy(id);
    try {
      const res = await fetch(`/api/color-options/${id}`, { method: "DELETE" });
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
        <form onSubmit={addColor} className="flex flex-wrap items-end gap-4">
          <label className="text-sm text-white/80">
            Name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block min-w-[140px] rounded-xl border border-white/20 bg-black/20 px-3 py-2 text-white"
              placeholder="Rose Gold"
            />
          </label>
          <label className="text-sm text-white/80">
            Swatch
            <input
              type="color"
              value={hex}
              onChange={(e) => setHex(e.target.value)}
              className="mt-1 block h-10 w-16 cursor-pointer rounded-lg border border-white/20 bg-transparent"
            />
          </label>
          <label className="text-sm text-white/80">
            Sort order
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="mt-1 block w-24 rounded-xl border border-white/20 bg-black/20 px-3 py-2 text-white"
            />
          </label>
          <button
            type="submit"
            disabled={busy === "add"}
            className="rounded-xl bg-gradient-to-r from-[#B76E79] to-[#c98d96] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy === "add" ? "Adding…" : "Add colour"}
          </button>
        </form>
      </GlassPanel>

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[640px] text-left text-sm text-white/90">
          <thead className="border-b border-white/10 bg-white/5 text-xs uppercase tracking-wide text-white/50">
            <tr>
              <th className="px-4 py-3">Swatch</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, idx) => (
              <tr key={rowKey(row, idx)} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3">
                  <input
                    type="color"
                    value={row.hex}
                    onChange={(e) => patch(row._id, { hex: e.target.value })}
                    disabled={busy === row._id}
                    className="h-9 w-14 cursor-pointer rounded border border-white/20 bg-transparent"
                  />
                </td>
                <td className="px-4 py-3 font-medium">{row.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-white/60">{row.slug}</td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    value={row.sortOrder}
                    onChange={(e) => patch(row._id, { sortOrder: Number(e.target.value) })}
                    disabled={busy === row._id}
                    className="w-20 rounded-lg border border-white/20 bg-black/30 px-2 py-1 text-white"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={row.active}
                    onChange={(e) => patch(row._id, { active: e.target.checked })}
                    disabled={busy === row._id}
                    className="rounded border-white/30"
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => remove(row._id)}
                    disabled={busy === row._id}
                    className="text-red-400 hover:text-red-300 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sorted.length === 0 ? (
          <p className="p-8 text-center text-white/50">No colours yet. Add one above — they appear in Shop filters.</p>
        ) : null}
      </div>
    </div>
  );
}
