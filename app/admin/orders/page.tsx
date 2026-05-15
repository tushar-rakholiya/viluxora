"use client";

import { useEffect, useState } from "react";
import {
  AdminOrdersTable,
  type AdminOrderRow,
} from "@/components/admin/AdminOrdersTable";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/orders");
        const data = (await res.json()) as { orders?: AdminOrderRow[]; error?: string };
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
