"use client";

import { useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";
import { GlassPanel } from "@/components/ui/GlassPanel";

export type AdminFaqRow = {
  _id: string;
  question: string;
  answer: string;
  sortOrder: number;
};

export function FaqsAdminClient({ initial }: { initial: AdminFaqRow[] }) {
  const [rows, setRows] = useState<AdminFaqRow[]>(initial);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const adminQ = useAdminSearchQuery();
  const sortedRows = useMemo(() => {
    const filtered = filterByAdminSearch(rows, adminQ, (r) => [r.question, r.answer]);
    return [...filtered].sort((a, b) =>
      a.sortOrder !== b.sortOrder ? a.sortOrder - b.sortOrder : a._id.localeCompare(b._id),
    );
  }, [rows, adminQ]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch("/api/faqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          answer: answer.trim(),
          sortOrder,
        }),
      });
      const data = (await res.json()) as { faq?: AdminFaqRow & { id?: string }; error?: unknown };
      if (!res.ok) {
        setErr(JSON.stringify(data.error ?? "Failed"));
        return;
      }
      if (data.faq) {
        const f = data.faq;
        setRows((r) => [
          ...r,
          {
            _id: String(f._id ?? f.id ?? ""),
            question: f.question,
            answer: f.answer,
            sortOrder: f.sortOrder ?? 0,
          },
        ]);
        setQuestion("");
        setAnswer("");
        setSortOrder(0);
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this FAQ?")) return;
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/faqs/${id}`, { method: "DELETE" });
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
        Add questions and answers here. They will appear automatically on the storefront{" "}
        <code className="font-mono text-xs">/faqs</code> page.
      </p>

      {err ? <p className="text-sm text-red-400">{err}</p> : null}

      <GlassPanel className="border-white/15 p-6">
        <h2 className="text-lg font-semibold text-white">Add FAQ</h2>
        <form onSubmit={add} className="mt-4 grid gap-4">
          <label className="block text-sm text-white/80">
            Question
            <input
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
              placeholder="What do you offer?"
            />
          </label>
          <label className="block text-sm text-white/80">
            Answer
            <textarea
              required
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={5}
              className="mt-1 w-full rounded-xl border border-white/20 bg-black/20 px-4 py-2.5 text-white"
              placeholder="Write the answer here…"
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
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[#B76E79] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? "Saving…" : "Add"}
          </button>
        </form>
      </GlassPanel>

      <GlassPanel className="border-white/15 p-6">
        <h2 className="text-lg font-semibold text-white">Current ({sortedRows.length})</h2>
        <ul className="mt-4 space-y-6">
          {sortedRows.map((row) => (
            <li key={row._id} className="border-b border-white/10 pb-6 last:border-0">
              <p className="text-sm font-medium text-white">{row.question}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-white/70">{row.answer}</p>
              <p className="mt-2 text-xs text-white/40">order {row.sortOrder}</p>
              <button
                type="button"
                onClick={() => remove(row._id)}
                disabled={busy}
                className="mt-3 text-xs text-red-300 hover:underline disabled:opacity-50"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </GlassPanel>
    </div>
  );
}

