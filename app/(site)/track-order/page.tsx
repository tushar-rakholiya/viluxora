"use client";

import { useState } from "react";
import { vxPageShell } from "@/lib/storefront-classes";

const primaryBtnClass =
  "vx-btn-luxury w-full rounded-xl bg-[#FF3E6C] py-3 text-sm font-semibold text-white shadow-md shadow-pink-500/20 transition hover:brightness-105 active:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";

const inputClass =
  "mt-1 w-full rounded-xl border border-[#E8E4F0] bg-white px-4 py-3 text-[#111111] placeholder:text-[#111111]/40 focus:border-[#FF3E6C]/40 focus:outline-none focus:ring-2 focus:ring-[#FF3E6C]/15";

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
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6aa0]">Support</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#3f3558] sm:text-4xl">
          Track your order or shipment
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#3f3558]/75">
          Enter your Vi.Luxora order ID (from confirmation email) or Shiprocket AWB. Order ID works after
          payment; AWB tracking uses your Shiprocket account on the server.
        </p>

        <form onSubmit={submit} className="mt-10 max-w-xl space-y-6">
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
              <input type="radio" name="m" checked={mode === "awb"} onChange={() => setMode("awb")} />
              AWB
            </label>
          </div>
          <div>
            <label className="text-xs font-medium text-[#3f3558]/60">
              {mode === "order" ? "Order ID" : "AWB number"}
            </label>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={mode === "order" ? "Paste order id" : "AWB from courier"}
              className={inputClass}
            />
          </div>
          <button type="submit" disabled={loading} className={primaryBtnClass}>
            {loading ? "Searching…" : "Track"}
          </button>
        </form>

        {err ? <p className="mt-6 text-center text-red-600">{err}</p> : null}
        {result ? (
          <div className="mt-10 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6aa0]">Result</p>
            <pre className="mt-2 max-h-96 overflow-auto rounded-xl border border-[#E8E4F0] bg-white p-4 text-xs text-[#111111]/85">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        ) : null}
      </div>
    </div>
  );
}
