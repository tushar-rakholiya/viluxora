"use client";

import { useEffect, useState } from "react";
import { formatInr } from "@/lib/format";
import { GlassPanel } from "@/components/ui/GlassPanel";

type OrderRow = {
  _id: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  email?: string;
  razorpayOrderId?: string;
  trackingUrl?: string;
  shippingAddress?: { fullName: string; phone: string; city: string };
};

const orderStatuses = ["Pending", "Paid", "Shipped", "Delivered"] as const;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/orders");
        const data = (await res.json()) as { orders?: OrderRow[]; error?: string };
        if (!res.ok) {
          setError(data.error || "Failed to load orders");
          return;
        }
        if (!cancelled && data.orders) {
          setOrders(
            data.orders.map((o) => ({
              ...o,
              _id: String(o._id),
              createdAt:
                typeof o.createdAt === "string"
                  ? o.createdAt
                  : new Date(o.createdAt as unknown as Date).toISOString(),
            }))
          );
        }
      } catch {
        setError("Network error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function updateStatus(id: string, orderStatus: (typeof orderStatuses)[number]) {
    setBusyId(id);
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    });
    if (!res.ok) {
      setBusyId(null);
      return;
    }
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, orderStatus } : o)));
    setBusyId(null);
  }

  async function removeOrder(id: string) {
    if (!confirm("Delete this order?")) return;
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(data?.error ?? "Failed to delete order");
        return;
      }
      setOrders((prev) => prev.filter((o) => o._id !== id));
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return <p className="text-white/60">Loading orders…</p>;
  }

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Orders
      </h1>
      {error ? <p className="mt-4 text-amber-300">{error}</p> : null}

      <GlassPanel className="mt-8 overflow-x-auto border-white/20 bg-white/10 p-0">
        <table className="w-full min-w-[800px] text-left text-sm text-white/90">
          <thead className="border-b border-white/10 bg-white/5 text-xs uppercase text-white/50">
            <tr>
              <th className="px-3 py-3">ID</th>
              <th className="px-3 py-3">Customer</th>
              <th className="px-3 py-3">Amount</th>
              <th className="px-3 py-3">Payment</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Date</th>
              <th className="px-3 py-3">Track</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-white/50">
                  No orders yet.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o._id} className="border-b border-white/5 align-top">
                  <td className="max-w-[120px] truncate px-3 py-3 font-mono text-xs text-white/60">
                    {o._id}
                  </td>
                  <td className="px-3 py-3 text-white/80">
                    {o.shippingAddress?.fullName ?? "—"}
                    <br />
                    <span className="text-xs text-white/50">{o.email ?? o.shippingAddress?.phone}</span>
                  </td>
                  <td className="px-3 py-3">{formatInr(o.totalAmount)}</td>
                  <td className="px-3 py-3">{o.paymentStatus}</td>
                  <td className="px-3 py-3">
                    <select
                      value={o.orderStatus}
                      onChange={(e) =>
                        updateStatus(o._id, e.target.value as (typeof orderStatuses)[number])
                      }
                      className="rounded-lg border border-white/20 bg-black/30 px-2 py-1 text-xs text-white"
                    >
                      {orderStatuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-xs text-white/60">
                    {new Date(o.createdAt).toLocaleString("en-IN")}
                  </td>
                  <td className="px-3 py-3">
                    {o.trackingUrl ? (
                      <a
                        href={o.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#F8C8DC] hover:underline"
                      >
                        Track
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => removeOrder(o._id)}
                      disabled={busyId === o._id}
                      className="text-red-300 hover:underline disabled:opacity-50"
                    >
                      {busyId === o._id ? "Working…" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </GlassPanel>
    </div>
  );
}
