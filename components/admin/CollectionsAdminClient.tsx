"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";
import { GlassPanel } from "@/components/ui/GlassPanel";

export type AdminCollectionRow = {
  _id: string;
  title: string;
  slug: string;
  images: string[];
  image: string;
  hoverImage?: string;
  description: string;
  shopCategory: string;
  sortOrder: number;
  productIds: string[];
};

export function CollectionsAdminClient({ initial }: { initial: AdminCollectionRow[] }) {
  const [rows, setRows] = useState(initial);
  const adminQ = useAdminSearchQuery();
  const visibleRows = useMemo(
    () => filterByAdminSearch(rows, adminQ, (r) => [r.title, r.slug, r.shopCategory]),
    [rows, adminQ],
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [imageMain, setImageMain] = useState("");
  const [imageHover, setImageHover] = useState("");
  const [shopCategory, setShopCategory] = useState("Press-On Nails");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [products, setProducts] = useState<Array<{ id: string; name: string }>>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products");
      const data = (await res.json()) as {
        products?: Array<{ id?: string; _id?: string; name?: string }>;
      };
      if (Array.isArray(data.products)) {
        setProducts(
          data.products
            .map((p) => ({
              id: String(p.id ?? p._id ?? ""),
              name: String(p.name ?? ""),
            }))
            .filter((p) => p.id && p.name)
        );
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const images = [imageMain.trim(), imageHover.trim()].filter(Boolean);

      const productIds = Object.entries(selected)
        .filter(([, v]) => v)
        .map(([k]) => k);

      const url = editingId ? `/api/collections/${editingId}` : "/api/collections";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          images,
          shopCategory: shopCategory.trim(),
          description: description.trim(),
          sortOrder,
          productIds,
        }),
      });
      const data = (await res.json()) as {
        collection?: AdminCollectionRow & { _id?: unknown; id?: string; images?: unknown };
        productIds?: string[];
        error?: unknown;
      };
      if (!res.ok) {
        setErr(JSON.stringify(data.error ?? "Failed"));
        return;
      }
      if (data.collection) {
        const c = data.collection as AdminCollectionRow & {
          id?: string;
          images?: unknown;
        };
        const imgs = Array.isArray(c.images)
          ? (c.images as string[])
          : [c.image].filter(Boolean);
        const nextRow: AdminCollectionRow = {
          ...c,
          _id: String(c._id ?? c.id ?? ""),
          images: imgs,
          image: imgs[0] ?? "",
          hoverImage: imgs[1],
          description: c.description ?? "",
          productIds: Array.isArray(data.productIds) ? data.productIds : productIds,
        };
        setRows((r) => {
          if (editingId) return r.map((x) => (x._id === editingId ? nextRow : x));
          return [...r, nextRow];
        });
        setTitle("");
        setImageMain("");
        setImageHover("");
        setDescription("");
        setSortOrder(0);
        setSelected({});
        setEditingId(null);
      }
    } finally {
      setBusy(false);
    }
  }

  function startEdit(c: AdminCollectionRow) {
    setEditingId(c._id);
    setTitle(c.title);
    const imgs = c.images ?? [];
    setImageMain(imgs[0] ?? c.image ?? "");
    setImageHover(imgs[1] ?? c.hoverImage ?? "");
    setShopCategory(c.shopCategory);
    setDescription(c.description ?? "");
    setSortOrder(c.sortOrder ?? 0);
    setSelected(() => {
      const next: Record<string, boolean> = {};
      for (const id of c.productIds ?? []) next[id] = true;
      return next;
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setTitle("");
    setImageMain("");
    setImageHover("");
    setShopCategory("Press-On Nails");
    setDescription("");
    setSortOrder(0);
    setSelected({});
  }

  async function remove(id: string) {
    if (!confirm("Delete this collection card?")) return;
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/collections/${id}`, { method: "DELETE" });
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
      {err ? <p className="text-sm text-red-400">{err}</p> : null}

      <GlassPanel className="border-white/15 p-6">
        <h2 className="text-lg font-semibold text-white">{editingId ? "Edit collection" : "New collection"}</h2>
        <form onSubmit={add} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-white/80 sm:col-span-2">
            Title
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
              placeholder="Beach Babe"
            />
          </label>
          <label className="block text-sm text-white/80 sm:col-span-2">
            Main image URL (card default)
            <input
              required
              value={imageMain}
              onChange={(e) => setImageMain(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 font-mono text-sm text-white"
              placeholder="https://… or /path/to/image.jpg"
            />
          </label>
          <label className="block text-sm text-white/80 sm:col-span-2">
            Hover image URL (optional — swap on mouse over)
            <input
              value={imageHover}
              onChange={(e) => setImageHover(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 font-mono text-sm text-white"
              placeholder="Second image for hover effect"
            />
          </label>
          <label className="block text-sm text-white/80">
            Shop category (filter link)
            <input
              required
              value={shopCategory}
              onChange={(e) => setShopCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
              title="Users land on Shop All with this category filter"
            />
          </label>
          <label className="block text-sm text-white/80">
            Sort order
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
            />
          </label>
          <label className="block text-sm text-white/80 sm:col-span-2">
            Description (optional)
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
            />
          </label>

          <div className="sm:col-span-2">
            <p className="text-sm text-white/80">Select products for this collection (tick)</p>
            <div className="mt-2 max-h-64 overflow-auto rounded-xl border border-white/15 bg-black/10 p-3">
              {products.length === 0 ? (
                <p className="text-xs text-white/45">Loading products…</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {products.map((p) => (
                    <label key={p.id} className="flex items-center gap-2 text-xs text-white/80">
                      <input
                        type="checkbox"
                        checked={!!selected[p.id]}
                        onChange={(e) =>
                          setSelected((s) => ({ ...s, [p.id]: e.target.checked }))
                        }
                      />
                      <span className="line-clamp-1">{p.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <p className="mt-2 text-xs text-white/45">
              Selected: {Object.values(selected).filter(Boolean).length}
            </p>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-gradient-to-r from-[#B76E79] to-[#c98d96] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Saving…" : editingId ? "Update collection" : "Create collection"}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={cancelEdit}
                disabled={busy}
                className="ml-3 rounded-xl border border-white/20 bg-black/20 px-6 py-3 text-sm font-semibold text-white/80 hover:bg-black/30 disabled:opacity-50"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </GlassPanel>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleRows
          .slice()
          .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title))
          .map((c) => {
            const thumb = c.images[0] ?? c.image;
            const remote = thumb.startsWith("http");
            const hasHover = Boolean(c.images[1] ?? c.hoverImage);
            return (
              <GlassPanel key={c._id} className="overflow-hidden border-white/15">
                <div className="relative aspect-square bg-black/30">
                  <Image
                    src={thumb || "/logo-viluxora.svg"}
                    alt={c.title}
                    fill
                    className="object-cover"
                    unoptimized={remote}
                  />
                </div>
                <div className="p-4">
                  <p className="font-semibold text-white">{c.title}</p>
                  <p className="mt-1 font-mono text-xs text-white/50">/{c.slug}</p>
                  <p className="mt-2 text-xs text-white/60">
                    Shop → category: <span className="text-[#F8C8DC]">{c.shopCategory}</span>
                  </p>
                  <p className="mt-1 text-xs text-white/45">Products linked: {c.productIds.length}</p>
                  {hasHover ? (
                    <p className="mt-1 text-xs text-[#F8C8DC]/80">Hover image set</p>
                  ) : (
                    <p className="mt-1 text-xs text-white/45">Hover image: none</p>
                  )}
                  <div className="mt-4 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => startEdit(c)}
                      disabled={busy}
                      className="text-sm text-[#F8C8DC] hover:underline disabled:opacity-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(c._id)}
                      disabled={busy}
                      className="text-sm text-red-400 hover:text-red-300 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </GlassPanel>
            );
          })}
      </div>
      {rows.length === 0 ? (
        <p className="text-center text-white/50">No collections — create one above for the Collections page.</p>
      ) : null}
    </div>
  );
}
