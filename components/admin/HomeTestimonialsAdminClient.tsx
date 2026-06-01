"use client";

import { useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";
import Image from "next/image";
import { GlassPanel } from "@/components/ui/GlassPanel";

export type AdminHomeTestimonialRow = {
  _id: string;
  quote: string;
  author: string;
  image: string;
  stars: number;
  sortOrder: number;
};

export function HomeTestimonialsAdminClient({ initial }: { initial: AdminHomeTestimonialRow[] }) {
  const [rows, setRows] = useState(initial);
  const adminQ = useAdminSearchQuery();
  const visibleRows = useMemo(
    () => filterByAdminSearch(rows, adminQ, (r) => [r.author, r.quote]),
    [rows, adminQ],
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [quote, setQuote] = useState("");
  const [author, setAuthor] = useState("");
  const [image, setImage] = useState("");
  const [stars, setStars] = useState(5);
  const [sortOrder, setSortOrder] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const url = editingId ? `/api/home-testimonials/${editingId}` : "/api/home-testimonials";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quote: quote.trim(),
          author: author.trim(),
          image: image.trim(),
          stars,
          sortOrder,
        }),
      });
      const data = (await res.json()) as {
        testimonial?: AdminHomeTestimonialRow & { id?: string };
        error?: unknown;
      };
      if (!res.ok) {
        setErr(JSON.stringify(data.error ?? "Failed"));
        return;
      }
      if (data.testimonial) {
        const t = data.testimonial;
        const nextRow: AdminHomeTestimonialRow = {
          _id: String(t._id ?? t.id ?? ""),
          quote: t.quote,
          author: t.author,
          image: t.image,
          stars: t.stars,
          sortOrder: t.sortOrder ?? 0,
        };
        setRows((r) => (editingId ? r.map((x) => (x._id === editingId ? nextRow : x)) : [...r, nextRow]));
        setQuote("");
        setAuthor("");
        setImage("");
        setStars(5);
        setSortOrder(0);
        setEditingId(null);
      }
    } finally {
      setBusy(false);
    }
  }

  function startEdit(row: AdminHomeTestimonialRow) {
    setEditingId(row._id);
    setQuote(row.quote);
    setAuthor(row.author);
    setImage(row.image);
    setStars(row.stars);
    setSortOrder(row.sortOrder ?? 0);
  }

  function cancelEdit() {
    setEditingId(null);
    setQuote("");
    setAuthor("");
    setImage("");
    setStars(5);
    setSortOrder(0);
  }

  async function remove(id: string) {
    if (!confirm("Delete this testimonial?")) return;
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/home-testimonials/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: unknown };
        setErr(JSON.stringify(data.error ?? "Failed"));
        return;
      }
      setRows((r) => r.filter((x) => x._id !== id));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 space-y-8">
      <p className="max-w-2xl text-sm leading-relaxed text-white/70">
        These appear on the storefront home page in &ldquo;What Our Beauties Say&rdquo; — quote, name, star
        count, and a square nail photo (HTTPS URL, e.g. Unsplash or Cloudinary).
      </p>
      {err ? <p className="text-sm text-red-400">{err}</p> : null}

      <GlassPanel className="border-white/15 p-6">
        <h2 className="text-lg font-semibold text-white">{editingId ? "Edit testimonial" : "Add testimonial"}</h2>
        <form onSubmit={add} className="mt-4 grid gap-4">
          <label className="block text-sm text-white/80">
            Quote
            <textarea
              required
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              rows={4}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
              placeholder="What they loved about Vi.Luxora…"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-white/80">
              Author name
              <input
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
                placeholder="Mehak A."
              />
            </label>
            <label className="block text-sm text-white/80">
              Image URL (HTTPS)
              <input
                required
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
                placeholder="https://images.unsplash.com/..."
              />
            </label>
            <label className="block text-sm text-white/80">
              Stars (1–5)
              <input
                type="number"
                min={1}
                max={5}
                value={stars}
                onChange={(e) => setStars(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
              />
            </label>
            <label className="block text-sm text-white/80">
              Sort order (lower first)
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[#B76E79] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? "Saving…" : editingId ? "Update testimonial" : "Add testimonial"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={cancelEdit}
              disabled={busy}
              className="rounded-xl border border-white/20 bg-black/20 px-5 py-2.5 text-sm font-medium text-white/80 hover:bg-black/30 disabled:opacity-50"
            >
              Cancel
            </button>
          ) : null}
        </form>
      </GlassPanel>

      <GlassPanel className="border-white/15 p-6">
        <h2 className="text-lg font-semibold text-white">Current ({rows.length})</h2>
        <ul className="mt-4 space-y-6">
          {visibleRows.map((row) => (
            <li
              key={row._id}
              className="flex flex-col gap-4 border-b border-white/10 pb-6 last:border-0 sm:flex-row sm:items-start"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-black/30">
                {row.image ? (
                  <Image src={row.image} alt="" fill className="object-cover" unoptimized />
                ) : null}
              </div>
              <div className="min-w-0 flex-1 text-sm text-white/85">
                <p className="line-clamp-3">&ldquo;{row.quote}&rdquo;</p>
                <p className="mt-2 text-white/60">
                  — {row.author} · {row.stars}★ · order {row.sortOrder}
                </p>
                <div className="mt-3 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => startEdit(row)}
                    disabled={busy}
                    className="text-xs text-[#F8C8DC] hover:underline disabled:opacity-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(row._id)}
                    disabled={busy}
                    className="text-xs text-red-300 hover:underline disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </GlassPanel>
    </div>
  );
}
