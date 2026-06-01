"use client";

import { useEffect, useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";
import Image from "next/image";
import { GlassPanel } from "@/components/ui/GlassPanel";

export type AdminHomeSocialTile = {
  slot: number; // 1..4
  image: string;
  alt: string;
};

const FALLBACKS: AdminHomeSocialTile[] = [
  { slot: 1, image: "/home/social/tile-1.png", alt: "Press-on nails" },
  { slot: 2, image: "/home/social/tile-2.png", alt: "Press-on nails" },
  { slot: 3, image: "/home/social/tile-3.png", alt: "Press-on nails" },
  { slot: 4, image: "/home/social/tile-4.png", alt: "Press-on nails" },
];

export function HomeSocialTilesAdminClient({ initial }: { initial: AdminHomeSocialTile[] }) {
  const merged = useMemo(() => {
    const map = new Map<number, AdminHomeSocialTile>();
    for (const t of initial) map.set(t.slot, t);
    return FALLBACKS.map((f) => map.get(f.slot) ?? f);
  }, [initial]);

  const [tiles, setTiles] = useState<AdminHomeSocialTile[]>(merged);
  const adminQ = useAdminSearchQuery();
  const visibleTiles = useMemo(
    () => filterByAdminSearch(tiles, adminQ, (t) => [t.alt, String(t.slot)]),
    [tiles, adminQ],
  );
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  useEffect(() => setTiles(merged), [merged]);

  function update(slot: number, patch: Partial<AdminHomeSocialTile>) {
    setTiles((prev) => prev.map((t) => (t.slot === slot ? { ...t, ...patch } : t)));
  }

  async function save() {
    setErr(null);
    setOk(null);
    setBusy(true);
    const normalized = tiles.map((t) => ({
      slot: t.slot,
      image: t.image.trim().replace(/^["'«»]+|["'«»]+$/g, "").trim(),
      alt: (t.alt ?? "").trim(),
    }));
    try {
      const res = await fetch("/api/home-social-tiles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ tiles: normalized }),
      });
      const data = (await res.json()) as { tiles?: AdminHomeSocialTile[]; error?: unknown; detail?: unknown };
      if (!res.ok) {
        const hint = typeof data.detail === "string" ? ` ${data.detail}` : "";
        setErr(`${typeof data.error === "string" ? data.error : JSON.stringify(data.error ?? res.status)}.${hint}`);
        return;
      }
      if (Array.isArray(data.tiles)) {
        const map = new Map(data.tiles.map((x) => [x.slot, x]));
        setTiles(FALLBACKS.map((f) => map.get(f.slot) ?? f));
      }
      setOk("Saved — homepage tiles update for everyone (refresh home if needed).");
      window.setTimeout(() => setOk(null), 3200);
    } catch {
      setErr("Network error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <p className="max-w-2xl text-sm leading-relaxed text-white/70">
        Paste a full image address (e.g. <code className="font-mono text-xs">https://…</code> from CDN, Shopify, Imgur,
        or your host) — or keep a site path such as{" "}
        <code className="font-mono text-xs">/home/social/tile-1.png</code>. Save updates the homepage for all visitors.
      </p>
      {err ? <p className="text-sm text-red-400">{err}</p> : null}
      {ok ? <p className="text-sm text-emerald-300">{ok}</p> : null}

      <GlassPanel className="border-white/15 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-white">Edit tiles</h2>
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="rounded-xl bg-[#B76E79] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save"}
          </button>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleTiles.map((t) => (
            <div key={t.slot} className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
                Tile {t.slot}
              </div>
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-black/20">
                {t.image ? (
                  <Image src={t.image} alt={t.alt || ""} fill className="object-cover" unoptimized />
                ) : null}
              </div>
              <label className="block text-sm text-white/80">
                Image URL / Path
                <input
                  value={t.image}
                  onChange={(e) => update(t.slot, { image: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
                  placeholder="https://... or /home/social/..."
                />
              </label>
              <label className="block text-sm text-white/80">
                Alt text
                <input
                  value={t.alt}
                  onChange={(e) => update(t.slot, { alt: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
                  placeholder="Press-on nails"
                />
              </label>
            </div>
          ))}
        </div>
      </GlassPanel>
    </div>
  );
}

