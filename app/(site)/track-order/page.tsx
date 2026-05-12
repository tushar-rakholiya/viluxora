"use client";

import { useState } from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { vxPageShell } from "@/lib/storefront-classes";

export default function TrackOrderPage() {
  const [mode, setMode] = useState<"order" | "awb">("order");
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<unknown>(null);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, value: value.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(typeof data.error === "string" ? data.error : "Track failed");
        return;
      }
      setResult(data);
    } catch {
      setErr("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`${vxPageShell} py-16`}>
      <div className="mx-auto max-w-3xl px-4">
        <div className="vx-glass-saas rounded-3xl p-6 shadow-lg shadow-violet-900/10 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6aa0]">Support</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#3f3558] sm:text-4xl">
            Track your order or shipment
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#3f3558]/75">
            Enter your Vi.Luxora order ID (from confirmation email) or Shiprocket AWB. Order ID works
            after payment; AWB tracking uses your Shiprocket account on the server.
          </p>
        </div>

        <GlassPanel strong className="mt-10 rounded-3xl p-6 sm:p-8">
          <form onSubmit={submit} className="space-y-6">
            <div className="flex gap-6 text-sm font-medium text-[#3f3558]">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="m"
                  checked={mode === "order"}
                  onChange={() => setMode("order")}
                />
                Order ID
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="m"
                  checked={mode === "awb"}
                  onChange={() => setMode("awb")}
                />
                AWB
              </label>
            </div>
            <div>
              <label className="text-xs font-medium text-[#3f3558]/60">
                {mode === "order" ? "MongoDB Order ID" : "AWB number"}
              </label>
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={mode === "order" ? "Paste order id" : "AWB from courier"}
                className="mt-1 w-full rounded-xl border border-white/55 bg-white/45 px-4 py-3 text-[#3f3558] shadow-inner shadow-white/15 backdrop-blur-md focus:border-[#FF3E6C]/35 focus:outline-none focus:ring-2 focus:ring-[#FF3E6C]/10"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="vx-btn-luxury w-full rounded-xl bg-gradient-to-r from-[#FF3E6C] to-[#f472b6] py-3 text-sm font-semibold text-white shadow-md shadow-pink-500/20 disabled:opacity-50"
            >
              {loading ? "Searching…" : "Track"}
            </button>
          </form>
        </GlassPanel>

        {err ? <p className="mt-6 text-center text-red-600">{err}</p> : null}
        {result ? (
          <GlassPanel strong className="mt-8 rounded-3xl p-6">
            <pre className="max-h-96 overflow-auto text-xs text-[#3f3558]/85">
              {JSON.stringify(result, null, 2)}
            </pre>
          </GlassPanel>
        ) : null}
      </div>
    </div>
  );
}
