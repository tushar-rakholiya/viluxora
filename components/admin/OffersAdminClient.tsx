"use client";

import { useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";
import { GlassPanel } from "@/components/ui/GlassPanel";

export type AdminOfferRow = {
  id: string;
  placement: "TOP" | "SECONDARY";
  text: string;
  href: string;
  enabled: boolean;
  sortOrder: number;
};

function placementLabel(p: AdminOfferRow["placement"]) {
  return p === "TOP" ? "Top bar (rotating)" : "Secondary bar (scrolling)";
}

type OfferApiOffer = {
  id: string;
  placement: "TOP" | "SECONDARY";
  text: string;
  href: string | null;
  enabled: boolean;
  sortOrder: number;
};

function OffersList({
  title,
  items,
  busy,
  onToggleEnabled,
  onEditText,
  onEditHref,
  onSetOrder,
  onDelete,
}: {
  title: string;
  items: AdminOfferRow[];
  busy: boolean;
  onToggleEnabled: (id: string, currentEnabled: boolean) => void;
  onEditText: (id: string, current: string) => void;
  onEditHref: (id: string, current: string) => void;
  onSetOrder: (id: string, current: number) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <GlassPanel className="border-white/15 p-6">
      <h2 className="text-lg font-semibold text-white">
        {title} <span className="text-white/50">({items.length})</span>
      </h2>
      <ul className="mt-4 space-y-4">
        {items.map((row) => (
          <li key={row.id} className="rounded-2xl border border-white/10 bg-black/10 p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0">
                <p className="text-xs text-white/50">{placementLabel(row.placement)}</p>
                <p className="mt-1 break-words text-sm font-medium text-white">{row.text}</p>
                {row.href ? <p className="mt-1 break-all text-xs text-white/60">{row.href}</p> : null}
                <p className="mt-2 text-xs text-white/40">
                  order {row.sortOrder} · {row.enabled ? "enabled" : "disabled"}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/15 disabled:opacity-50"
                  onClick={() => onToggleEnabled(row.id, row.enabled)}
                >
                  {row.enabled ? "Disable" : "Enable"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/15 disabled:opacity-50"
                  onClick={() => onEditText(row.id, row.text)}
                >
                  Edit text
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/15 disabled:opacity-50"
                  onClick={() => onEditHref(row.id, row.href)}
                >
                  Edit link
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/15 disabled:opacity-50"
                  onClick={() => onSetOrder(row.id, row.sortOrder)}
                >
                  Set order
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="rounded-lg px-3 py-1.5 text-xs text-red-300 hover:underline disabled:opacity-50"
                  onClick={() => onDelete(row.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
        {items.length === 0 ? <li className="text-sm text-white/50">No offers yet.</li> : null}
      </ul>
    </GlassPanel>
  );
}

export function OffersAdminClient({ initial }: { initial: AdminOfferRow[] }) {
  const [rows, setRows] = useState<AdminOfferRow[]>(initial);
  const [placement, setPlacement] = useState<AdminOfferRow["placement"]>("TOP");
  const [text, setText] = useState("");
  const [href, setHref] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const adminQ = useAdminSearchQuery();
  const sortedRows = useMemo(() => {
    const filtered = filterByAdminSearch(rows, adminQ, (r) => [r.text, r.href]);
    return [...filtered].sort((a, b) => {
      if (a.placement !== b.placement) return a.placement.localeCompare(b.placement);
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.id.localeCompare(b.id);
    });
  }, [rows, adminQ]);

  const top = sortedRows.filter((r) => r.placement === "TOP");
  const secondary = sortedRows.filter((r) => r.placement === "SECONDARY");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          placement,
          text: text.trim(),
          href: href.trim(),
          enabled,
          sortOrder,
        }),
      });
      const data = (await res.json()) as { offer?: OfferApiOffer; error?: unknown };
      if (!res.ok) {
        setErr(JSON.stringify(data.error ?? "Failed"));
        return;
      }
      const offer = data.offer;
      if (offer) {
        setRows((r) => [
          ...r,
          {
            id: String(offer.id),
            placement: offer.placement,
            text: offer.text,
            href: offer.href ?? "",
            enabled: !!offer.enabled,
            sortOrder: Number(offer.sortOrder ?? 0),
          },
        ]);
        setText("");
        setHref("");
        setEnabled(true);
        setSortOrder(0);
      }
    } finally {
      setBusy(false);
    }
  }

  async function update(id: string, patch: Partial<AdminOfferRow>) {
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/offers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = (await res.json()) as { offer?: OfferApiOffer; error?: unknown };
      if (!res.ok) {
        setErr(JSON.stringify(data.error ?? "Failed"));
        return;
      }
      const offer = data.offer;
      if (offer) {
        setRows((r) =>
          r.map((x) =>
            x.id === id
              ? {
                  ...x,
                  placement: offer.placement,
                  text: offer.text,
                  href: offer.href ?? "",
                  enabled: !!offer.enabled,
                  sortOrder: Number(offer.sortOrder ?? 0),
                }
              : x
          )
        );
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this offer?")) return;
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/offers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = (await res.json()) as { error?: unknown };
      if (!res.ok) {
        setErr(JSON.stringify(data.error ?? "Failed"));
        return;
      }
      setRows((r) => r.filter((x) => x.id !== id));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 space-y-8">
      <p className="max-w-2xl text-sm leading-relaxed text-white/70">
        Create offers for the storefront announcement bars. <b>Top bar</b> rotates one offer at a time (like your first
        screenshot). <b>Secondary bar</b> scrolls offers smoothly (like your second screenshot).
      </p>

      {err ? <p className="text-sm text-red-400">{err}</p> : null}

      <GlassPanel className="border-white/15 p-6">
        <h2 className="text-lg font-semibold text-white">Add offer</h2>
        <form onSubmit={add} className="mt-4 grid gap-4">
          <label className="block text-sm text-white/80">
            Placement
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value as AdminOfferRow["placement"])}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
            >
              <option value="TOP">Top bar (rotating)</option>
              <option value="SECONDARY">Secondary bar (scrolling)</option>
            </select>
          </label>

          <label className="block text-sm text-white/80">
            Offer text
            <input
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
              placeholder="Get ₹100 OFF on Prepaid Orders"
            />
          </label>

          <label className="block text-sm text-white/80">
            Link (optional)
            <input
              value={href}
              onChange={(e) => setHref(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
              placeholder="/shop or https://..."
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm text-white/80">
              Sort order (lower first)
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
              />
            </label>
            <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/10 px-4 py-3 text-sm text-white/80">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="h-4 w-4"
              />
              Enabled
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[#B76E79] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? "Saving…" : "Add"}
          </button>
        </form>
      </GlassPanel>

      <OffersList
        title="Top bar offers"
        items={top}
        busy={busy}
        onToggleEnabled={(id, currentEnabled) => void update(id, { enabled: !currentEnabled })}
        onEditText={(id, current) => {
          const next = prompt("Edit text", current);
          if (next === null) return;
          void update(id, { text: next });
        }}
        onEditHref={(id, current) => {
          const next = prompt("Edit link (blank for none)", current);
          if (next === null) return;
          void update(id, { href: next });
        }}
        onSetOrder={(id, current) => {
          const nextRaw = prompt("Sort order (lower shows first)", String(current));
          if (nextRaw === null) return;
          const next = Number(nextRaw);
          if (!Number.isFinite(next)) return;
          void update(id, { sortOrder: next });
        }}
        onDelete={(id) => void remove(id)}
      />

      <OffersList
        title="Secondary bar offers"
        items={secondary}
        busy={busy}
        onToggleEnabled={(id, currentEnabled) => void update(id, { enabled: !currentEnabled })}
        onEditText={(id, current) => {
          const next = prompt("Edit text", current);
          if (next === null) return;
          void update(id, { text: next });
        }}
        onEditHref={(id, current) => {
          const next = prompt("Edit link (blank for none)", current);
          if (next === null) return;
          void update(id, { href: next });
        }}
        onSetOrder={(id, current) => {
          const nextRaw = prompt("Sort order (lower shows first)", String(current));
          if (nextRaw === null) return;
          const next = Number(nextRaw);
          if (!Number.isFinite(next)) return;
          void update(id, { sortOrder: next });
        }}
        onDelete={(id) => void remove(id)}
      />
    </div>
  );
}

