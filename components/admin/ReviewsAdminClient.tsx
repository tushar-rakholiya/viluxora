"use client";

import { useEffect, useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";
import Link from "next/link";

type Row = {
  id: string;
  productName: string;
  productSlug: string;
  rating: number;
  comment: string;
  email: string;
  displayName: string;
  anonymous: boolean;
  image: string | null;
  approved: boolean;
  featured: boolean;
  featureRequested: boolean;
  createdAt: string;
};

export function ReviewsAdminClient({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState<Row[]>(initial);
  const [saving, setSaving] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setRows(initial);
  }, [initial]);

  const adminQ = useAdminSearchQuery();
  const visibleRows = useMemo(
    () =>
      filterByAdminSearch(rows, adminQ, (r) => [
        r.productName,
        r.productSlug,
        r.displayName,
        r.email,
        r.comment,
      ]),
    [rows, adminQ],
  );
  const pending = useMemo(() => visibleRows.filter((r) => !r.approved), [visibleRows]);

  async function toggle(id: string, updates: Partial<Pick<Row, "approved" | "featured">>) {
    setSaving(id);
    setErr(null);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      if (!res.ok) return;
      setRows((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...updates } as Row : r))
      );
    } finally {
      setSaving(null);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this review?")) return;
    setSaving(id);
    setErr(null);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = (await res.json().catch(() => null)) as { error?: unknown } | null;
      if (!res.ok) {
        setErr(JSON.stringify(data?.error ?? "Failed"));
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== id));
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      {err ? <p className="text-sm text-red-400">{err}</p> : null}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="text-sm text-white/70">
          Pending: <span className="font-semibold text-white">{pending.length}</span>
        </p>
        <p className="mt-1 text-xs text-white/50">
          Approve to show on the product page and in the home customer review section. Featured sorts those reviews first on the home page.
        </p>
      </div>

      <div className="space-y-3">
        {visibleRows.map((r) => (
          <div key={r.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  <Link href={`/product/${r.productSlug}`} className="underline underline-offset-4">
                    {r.productName}
                  </Link>{" "}
                  <span className="text-white/50">·</span>{" "}
                  <span className="text-[#F8C8DC]">{"★".repeat(r.rating)}</span>
                </p>
                <p className="mt-1 text-xs text-white/50">
                  {new Date(r.createdAt).toLocaleString()} · {r.email}
                  {r.featureRequested ? " · requested home feature" : ""}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggle(r.id, { approved: !r.approved })}
                  disabled={saving === r.id}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    r.approved ? "bg-emerald-500/20 text-emerald-200" : "bg-white/10 text-white"
                  }`}
                >
                  {r.approved ? "Approved" : "Approve"}
                </button>
                <button
                  type="button"
                  onClick={() => toggle(r.id, { featured: !r.featured })}
                  disabled={saving === r.id}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    r.featured ? "bg-pink-500/20 text-pink-200" : "bg-white/10 text-white"
                  }`}
                >
                  {r.featured ? "Featured" : "Feature"}
                </button>
                <button
                  type="button"
                  onClick={() => remove(r.id)}
                  disabled={saving === r.id}
                  className="rounded-xl bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>

            <p className="mt-3 whitespace-pre-wrap text-sm text-white/80">{r.comment}</p>
            <p className="mt-2 text-xs text-white/55">
              Name:{" "}
              {r.anonymous ? "Anonymous" : r.displayName?.trim() ? r.displayName : "Customer"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

