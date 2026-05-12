"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatRsInr } from "@/lib/format";

export type LiveSearchHit = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
};

type SearchResponse = {
  suggestions: string[];
  products: LiveSearchHit[];
};

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightMatch({ text, q }: { text: string; q: string }) {
  const trimmed = q.trim();
  if (!trimmed) return <>{text}</>;
  try {
    const re = new RegExp(`(${escapeRegExp(trimmed)})`, "gi");
    const parts = text.split(re);
    return (
      <>
        {parts.map((part, i) =>
          trimmed.length > 0 && part.toLowerCase() === trimmed.toLowerCase() ? (
            <mark key={`${i}-${part}`} className="bg-yellow-300/90 px-0.5 text-inherit">
              {part}
            </mark>
          ) : (
            <span key={`${i}-${part}`}>{part}</span>
          )
        )}
      </>
    );
  } catch {
    return <>{text}</>;
  }
}

export function LiveSearchResults({
  q,
  active,
  onPickSuggestion,
  onClose,
}: {
  q: string;
  active: boolean;
  onPickSuggestion: (text: string) => void;
  onClose: () => void;
}) {
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const query = q.trim();
    if (!active || query.length === 0) {
      setData(null);
      setLoading(false);
      return;
    }

    const ac = new AbortController();
    const t = window.setTimeout(() => {
      setLoading(true);
      void (async () => {
        try {
          const res = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`, {
            signal: ac.signal,
          });
          if (!res.ok) {
            setData({ suggestions: [], products: [] });
            return;
          }
          const json = (await res.json()) as SearchResponse;
          setData({
            suggestions: Array.isArray(json.suggestions) ? json.suggestions : [],
            products: Array.isArray(json.products) ? json.products : [],
          });
        } catch (e) {
          if ((e as Error).name === "AbortError") return;
          setData({ suggestions: [], products: [] });
        } finally {
          setLoading(false);
        }
      })();
    }, 220);

    return () => {
      window.clearTimeout(t);
      ac.abort();
    };
  }, [q, active]);

  const query = q.trim();
  if (!active || query.length === 0) return null;

  const suggestions = data?.suggestions ?? [];
  const products = data?.products ?? [];
  const showEmpty = !loading && data !== null && suggestions.length === 0 && products.length === 0;

  return (
    <div className="mt-2 max-h-[min(36rem,calc(100vh-10rem))] overflow-hidden rounded-xl border border-black/10 bg-[#fef7f9] shadow-lg">
      {loading ? (
        <div className="flex items-center justify-center gap-2 px-4 py-10 text-base text-black/50">
          <span className="inline-block size-4 animate-spin rounded-full border-2 border-black/20 border-t-black/60" />
          Searching…
        </div>
      ) : (
        <div className="grid max-h-[min(36rem,calc(100vh-10rem))] grid-cols-1 divide-y divide-black/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="max-h-[min(36rem,calc(100vh-10rem))] overflow-y-auto p-4 sm:p-6">
            <h3 className="font-[Georgia,'Times_New_Roman',serif] text-base font-semibold text-black">
              Suggestions
            </h3>
            {suggestions.length === 0 ? (
              <p className="mt-3 text-sm text-black/45">{showEmpty ? "No matches." : "\u00a0"}</p>
            ) : (
              <ul className="mt-3 space-y-1">
                {suggestions.map((s) => (
                  <li key={s.toLowerCase()}>
                    <button
                      type="button"
                      onClick={() => onPickSuggestion(s)}
                      className="w-full rounded-md px-2 py-2 text-left text-sm text-black/85 transition hover:bg-black/[0.06]"
                    >
                      <HighlightMatch text={s} q={query} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="max-h-[min(36rem,calc(100vh-10rem))] overflow-y-auto p-4 sm:p-6">
            <h3 className="font-[Georgia,'Times_New_Roman',serif] text-lg font-semibold text-black">
              Products
            </h3>
            {products.length === 0 ? (
              <p className="mt-3 text-base text-black/45">{showEmpty ? "No matches." : "\u00a0"}</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {products.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/product/${p.slug}`}
                      className="-mx-1 flex items-center gap-4 rounded-xl border border-black/[0.06] bg-white/40 p-3 transition hover:border-black/10 hover:bg-black/[0.03] sm:gap-5 sm:p-4"
                      onClick={onClose}
                    >
                      <span className="relative size-[108px] shrink-0 overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-black/10 sm:size-[120px]">
                        {p.image ? (
                          // eslint-disable-next-line @next/next/no-img-element -- thumbnails may be arbitrary admin URLs
                          <img src={p.image} alt="" className="size-full object-cover" />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1 py-1">
                        <span className="font-[Georgia,'Times_New_Roman',serif] block text-base font-medium leading-snug text-black/90 sm:text-lg">
                          <HighlightMatch text={p.name} q={query} />
                        </span>
                        <span className="mt-1.5 block font-[family-name:var(--font-ui)] text-sm tabular-nums text-black/70 sm:text-base">
                          {formatRsInr(p.price)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
