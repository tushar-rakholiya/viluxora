"use client";

import { useEffect, useState } from "react";
import {
  AdminOrdersTable,
  type AdminOrderRow,
} from "@/components/admin/AdminOrdersTable";

function errorMessageFromApi(status: number, data: { error?: unknown }): string {
  const err = data?.error;
  if (typeof err === "string") return err;
  if (status === 401) return "Please sign in as admin.";
  if (status === 403) return "Admin access required.";
  if (status === 500) return "Server error loading orders. Check database migration on Railway.";
  return "Failed to load orders";
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/orders", { credentials: "include" });
        const raw = await res.text();
        let data: { orders?: AdminOrderRow[]; error?: unknown } = {};
        try {
          data = raw ? (JSON.parse(raw) as typeof data) : {};
        } catch {
          if (!cancelled) {
            setError(
              res.ok
                ? "Invalid response from server"
                : `Server error (${res.status}). Is the app running and database reachable?`
            );
          }
          return;
        }
        if (!res.ok) {
          if (!cancelled) setError(errorMessageFromApi(res.status, data));
          return;
        }
        if (!cancelled && Array.isArray(data.orders)) {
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
        if (!cancelled) {
          setError(
            "Could not reach the server. Start the app with npm run dev, or check your connection."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p className="text-white/60">Loading orders…</p>;
  }

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Orders
      </h1>
      <p className="mt-2 max-w-xl text-sm text-white/50">
        Expand an order for full shipping and line items. Set status to Shipped and enter AWB to
        email the customer a tracking link.
      </p>
      <AdminOrdersTable
        orders={orders}
        onOrdersChange={setOrders}
        error={error}
        onError={setError}
      />
    </div>
  );
}
