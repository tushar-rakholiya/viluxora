"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";
import { formatInr } from "@/lib/format";

export type AdminProductRow = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  category: string;
};

export function ProductsAdminClient({ initial }: { initial: AdminProductRow[] }) {
  const [rows, setRows] = useState<AdminProductRow[]>(initial);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const adminQ = useAdminSearchQuery();
  const sorted = useMemo(
    () => filterByAdminSearch(rows, adminQ, (p) => [p.name, p.slug, p.category]),
    [rows, adminQ],
  );

  async function remove(id: string) {
    if (!confirm("Delete this product?")) return;
    setErr(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = (await res.json().catch(() => null)) as { error?: unknown } | null;
      if (!res.ok) {
        const err = data?.error;
        setErr(typeof err === "string" ? err : "Could not delete product.");
        return;
      }
      setRows((prev) => prev.filter((p) => p._id !== id));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mt-8">
      {err ? <p className="mb-4 text-sm text-red-400">{err}</p> : null}
      <table className="w-full min-w-[720px] text-left text-sm text-white">
        <thead className="border-b border-white/15 bg-white/[0.07] text-xs uppercase tracking-wide text-white/75">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-8 text-center text-white/50">
                {adminQ.trim()
                  ? `No products match “${adminQ.trim()}”.`
                  : "No products yet. Add your first product."}
              </td>
            </tr>
          ) : (
            sorted.map((p) => (
              <tr key={p._id} className="border-b border-white/5">
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3 text-white/70">{p.category}</td>
                <td className="px-4 py-3">{formatInr(p.price)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-4">
                    <Link href={`/admin/products/${p._id}`} className="text-pink-300 hover:text-pink-200 hover:underline">
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(p._id)}
                      disabled={busyId === p._id}
                      className="text-red-300 hover:underline disabled:opacity-50"
                    >
                      {busyId === p._id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

