"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";
import { GlassPanel } from "@/components/ui/GlassPanel";
import type { LegalPageSlug } from "@/lib/site-legal-pages";

export type LegalPageAdminRow = {
  slug: LegalPageSlug;
  title: string;
  content: string;
  updatedAtIso: string | null;
};

const labels: Record<LegalPageSlug, { label: string; hint: string }> = {
  "privacy-policy": {
    label: "Privacy Policy",
    hint: "Storefront: /privacy-policy",
  },
  "shipping-policy": {
    label: "Shipping Policy",
    hint: "Storefront: /shipping-policy",
  },
  "terms-and-service": {
    label: "Terms And Service",
    hint: "Storefront: /terms-and-service",
  },
};

function EditorBlock({ row }: { row: LegalPageAdminRow }) {
  const router = useRouter();
  const [title, setTitle] = useState(row.title);
  const [content, setContent] = useState(row.content);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [updatedAtIso, setUpdatedAtIso] = useState(row.updatedAtIso);
  const meta = labels[row.slug];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setOk(null);
    setBusy(true);
    try {
      const res = await fetch("/api/legal-pages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          slug: row.slug,
          title: title.trim(),
          content: content.trim(),
        }),
      });
      let data: { page?: { updatedAt?: string }; error?: unknown; detail?: unknown } = {};
      try {
        data = (await res.json()) as typeof data;
      } catch {
        data = {};
      }
      if (!res.ok) {
        const hint =
          typeof data.detail === "string" ? ` ${data.detail}` : "";
        if (res.status === 401 || res.status === 403) {
          setErr(
            `${typeof data.error === "string" ? data.error : "Not authorized —"} sign in again as admin (not just storefront user). Open the Legal pages tab from the same browser where you clicked Admin.${hint}`
          );
        } else {
          const base =
            typeof data.error === "string"
              ? data.error
              : JSON.stringify(data.error ?? `HTTP ${res.status}`);
          setErr(`${base}.${hint}`);
        }
        return;
      }
      const iso = data.page?.updatedAt ? new Date(data.page.updatedAt).toISOString() : new Date().toISOString();
      setUpdatedAtIso(iso);
      setOk("Published — this text is saved and will show to all visitors (cache refreshed).");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <GlassPanel className="border-white/15 p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-white">{meta.label}</h2>
        <p className="font-mono text-xs text-white/45">{meta.hint}</p>
      </div>
      {updatedAtIso ? (
        <p className="mt-1 text-xs text-white/50">
          Last saved: {new Date(updatedAtIso).toLocaleString()}{" "}
          ·{" "}
          <Link
            href={`/${row.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#F8C8DC] underline-offset-2 hover:underline"
          >
            Open live page
          </Link>
        </p>
      ) : (
        <p className="mt-1 text-xs text-amber-200/80">
          Placeholder copy is shown to visitors until you save here once — after that only your saved version appears.
        </p>
      )}
      {ok ? <p className="mt-3 text-sm text-emerald-300">{ok}</p> : null}
      {err ? <p className="mt-3 text-sm text-red-400">{err}</p> : null}
      <form onSubmit={save} className="mt-4 grid gap-4">
        <label className="block text-sm text-white/80">
          Page title (shown as the main heading)
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
            maxLength={200}
          />
        </label>
        <label className="block text-sm text-white/80">
          Full page copy (paragraphs — line breaks are preserved)
          <textarea
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={18}
            className="mt-1 w-full resize-y rounded-xl border border-white/20 bg-black/20 px-4 py-3 font-mono text-sm leading-relaxed text-white"
            spellCheck="true"
          />
        </label>
        <div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[#B76E79] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c77d88] disabled:opacity-60"
          >
            {busy ? "Saving…" : "Save page"}
          </button>
        </div>
      </form>
    </GlassPanel>
  );
}

export function LegalPagesAdminClient({ initial }: { initial: LegalPageAdminRow[] }) {
  const adminQ = useAdminSearchQuery();
  const visible = useMemo(
    () => filterByAdminSearch(initial, adminQ, (r) => [r.title, r.slug]),
    [initial, adminQ],
  );

  return (
    <div className="mt-8 space-y-10">
      <p className="max-w-2xl text-sm leading-relaxed text-white/70">
        Saving writes to the database and updates the live footer pages for every visitor immediately (no separate publish
        step). Use plain paragraphs and line breaks.
      </p>
      <div className="space-y-10">
        {visible.map((row) => (
          <EditorBlock key={row.slug} row={row} />
        ))}
      </div>
    </div>
  );
}
