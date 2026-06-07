"use client";

import { useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";

export type CustomNailDesignRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
  designImage: string;
  createdAt: string;
};

function whatsappHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const n = digits.length === 10 ? `91${digits}` : digits.startsWith("91") ? digits : `91${digits}`;
  return `https://wa.me/${n}`;
}

export function CustomNailDesignAdminClient({ rows: initialRows }: { rows: CustomNailDesignRow[] }) {
  const adminQ = useAdminSearchQuery();
  const [rows, setRows] = useState(initialRows);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const visible = useMemo(
    () => filterByAdminSearch(rows, adminQ, (r) => [r.name, r.email, r.phone, r.notes]),
    [rows, adminQ],
  );

  async function removeRequest(id: string) {
    if (!confirm("Delete this custom design request? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/custom-nail-designs?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("delete failed");
      setRows((prev) => prev.filter((r) => r.id !== id));
    } catch {
      window.alert("Could not delete this request. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  if (rows.length === 0) {
    return (
      <p className="mt-10 text-sm text-white/50">
        No custom design requests yet. Run{" "}
        <code className="rounded bg-black/25 px-1.5 py-0.5 font-mono text-xs">npx prisma db push</code> if you just
        deployed the new form.
      </p>
    );
  }

  if (visible.length === 0) {
    return (
      <p className="mt-10 text-sm text-white/50">
        No requests match “{adminQ.trim()}”.
      </p>
    );
  }

  return (
    <ul className="mt-10 space-y-8">
      {visible.map((r) => (
        <li
          key={r.id}
          className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-white/90 backdrop-blur-sm sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-lg font-semibold text-white">{r.name}</p>
              <time className="mt-1 block text-xs text-white/45" dateTime={r.createdAt}>
                {new Date(r.createdAt).toLocaleString()}
              </time>
            </div>
            <button
              type="button"
              disabled={deletingId === r.id}
              onClick={() => void removeRequest(r.id)}
              className="shrink-0 rounded-lg border border-red-400/35 bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-200 transition hover:bg-red-500/25 disabled:opacity-50"
            >
              {deletingId === r.id ? "Deleting…" : "Delete"}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href={`mailto:${encodeURIComponent(r.email)}`}
              className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-[#F8C8DC] hover:bg-white/15"
            >
              Email {r.email}
            </a>
            <a
              href={whatsappHref(r.phone)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-[#25D366]/20 px-3 py-1.5 text-xs font-medium text-[#7dffb2] hover:bg-[#25D366]/30"
            >
              WhatsApp +91 {r.phone}
            </a>
          </div>
          {r.notes?.trim() ? (
            <p className="mt-4 whitespace-pre-wrap leading-relaxed text-white/80">
              <span className="font-semibold text-white/90">Notes: </span>
              {r.notes}
            </p>
          ) : null}
          <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-black/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={r.designImage}
              alt={`Design from ${r.name}`}
              className="mx-auto max-h-[min(420px,60vh)] w-full object-contain"
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
