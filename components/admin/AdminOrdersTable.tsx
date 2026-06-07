"use client";

import { Fragment, useMemo, useState } from "react";
import { filterByAdminSearch, useAdminSearchQuery } from "@/components/admin/admin-search-context";
import { formatInr } from "@/lib/format";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { awbFromTrackingUrl } from "@/lib/awb-from-tracking-url";
import { CopyTextButton } from "@/components/admin/CopyTextButton";

export type AdminOrderRow = {
  _id: string;
  orderNumber?: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  email?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  shiprocketOrderId?: string;
  shippingId?: string;
  trackingUrl?: string;
  shippingAddress?: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    country?: string;
  };
  items?: {
    name: string;
    quantity: number;
    price: number;
    nailShape?: string;
    nailSize?: string;
  }[];
};

const orderStatuses = ["Pending", "Paid", "Shipped", "Delivered"] as const;

type Props = {
  orders: AdminOrderRow[];
  onOrdersChange: (orders: AdminOrderRow[]) => void;
  error: string | null;
  onError: (msg: string | null) => void;
};

export function AdminOrdersTable({ orders, onOrdersChange, error, onError }: Props) {
  const adminQ = useAdminSearchQuery();
  const visibleOrders = useMemo(
    () =>
      filterByAdminSearch(orders, adminQ, (o) => [
        o._id,
        o.orderNumber,
        o.email,
        o.shippingAddress?.fullName,
        ...(o.items?.map((i) => i.name) ?? []),
      ]),
    [orders, adminQ],
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [shipDraft, setShipDraft] = useState<{ id: string; awb: string } | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function syncShiprocket(id: string) {
    setBusyId(id);
    onError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(id)}/shiprocket-sync`, {
        method: "POST",
        credentials: "include",
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        shiprocketOrderId?: string;
        order?: AdminOrderRow;
      } | null;
      if (!res.ok || !data?.ok) {
        onError(data?.error ?? "Could not send order to Shiprocket");
        return;
      }
      if (data.order) {
        const next = {
          ...data.order,
          _id: String(data.order._id),
          createdAt:
            typeof data.order.createdAt === "string"
              ? data.order.createdAt
              : new Date(data.order.createdAt as unknown as Date).toISOString(),
        };
        onOrdersChange(orders.map((o) => (o._id === id ? { ...o, ...next } : o)));
      }
      setSuccessMsg(
        `Order sent to Shiprocket${data.shiprocketOrderId ? ` (SR #${data.shiprocketOrderId})` : ""}. Check Shiprocket → Orders → New.`,
      );
    } catch {
      onError("Network error sending to Shiprocket");
    } finally {
      setBusyId(null);
    }
  }

  async function patchOrder(
    id: string,
    body: { orderStatus?: string; paymentStatus?: string; awb?: string }
  ): Promise<{ ok: boolean; emailSent?: boolean }> {
    setBusyId(id);
    onError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as {
        order?: AdminOrderRow;
        emailSent?: boolean;
        emailError?: string;
        error?: string | Record<string, unknown>;
      } | null;
      if (!res.ok) {
        const err =
          data?.emailError ??
          (typeof data?.error === "string" ? data.error : "Failed to update order");
        onError(err);
        if (data?.order) {
          const next = {
            ...data.order,
            _id: String(data.order._id),
            createdAt:
              typeof data.order.createdAt === "string"
                ? data.order.createdAt
                : new Date(data.order.createdAt as unknown as Date).toISOString(),
          };
          onOrdersChange(orders.map((o) => (o._id === id ? { ...o, ...next } : o)));
        }
        return { ok: false };
      }
      if (data?.order) {
        const next = {
          ...data.order,
          _id: String(data.order._id),
          createdAt:
            typeof data.order.createdAt === "string"
              ? data.order.createdAt
              : new Date(data.order.createdAt as unknown as Date).toISOString(),
        };
        onOrdersChange(orders.map((o) => (o._id === id ? { ...o, ...next } : o)));
      }
      if (data?.emailSent) {
        const to = data.order?.email ?? "customer";
        setSuccessMsg(`Tracking email sent to ${to}.`);
      } else if (data?.emailError) {
        onError(data.emailError);
      }
      return { ok: true, emailSent: data?.emailSent };
    } catch {
      onError("Network error");
      return { ok: false };
    } finally {
      setBusyId(null);
    }
  }

  async function updateStatus(id: string, orderStatus: (typeof orderStatuses)[number]) {
    const current = orders.find((o) => o._id === id);
    if (!current) return;

    if (orderStatus === "Shipped" && current.orderStatus !== "Shipped") {
      setShipDraft({
        id,
        awb: awbFromTrackingUrl(current.trackingUrl) ?? "",
      });
      setExpandedId(id);
      return;
    }

    await patchOrder(id, { orderStatus });
  }

  async function confirmShipped() {
    if (!shipDraft) return;
    const awb = shipDraft.awb.trim();
    if (awb.length < 4) {
      onError("Enter a valid AWB (at least 4 characters)");
      return;
    }
    const { ok } = await patchOrder(shipDraft.id, {
      orderStatus: "Shipped",
      awb,
    });
    if (ok) setShipDraft(null);
  }

  async function updateAwbOnly(id: string, awb: string) {
    const trimmed = awb.trim();
    if (trimmed.length < 4) {
      onError("Enter a valid AWB");
      return;
    }
    await patchOrder(id, { awb: trimmed });
  }

  async function removeOrder(id: string) {
    if (!confirm("Delete this order?")) return;
    onError(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        onError(data?.error ?? "Failed to delete order");
        return;
      }
      onOrdersChange(orders.filter((o) => o._id !== id));
      if (expandedId === id) setExpandedId(null);
      if (shipDraft?.id === id) setShipDraft(null);
    } finally {
      setBusyId(null);
    }
  }

  function formatAddress(addr: AdminOrderRow["shippingAddress"]) {
    if (!addr) return "—";
    const lines = [
      addr.fullName,
      addr.phone,
      addr.addressLine1,
      addr.addressLine2,
      [addr.city, addr.state, addr.pincode].filter(Boolean).join(", "),
      addr.country ?? "India",
    ].filter(Boolean);
    return lines.join(" · ");
  }

  return (
    <GlassPanel className="mt-8 overflow-x-auto border-white/15 p-0">
      {successMsg ? (
        <p className="border-b border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">
          {successMsg}
        </p>
      ) : null}
      {error ? (
        <p className="whitespace-pre-wrap border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-200">
          {error}
        </p>
      ) : null}
      <table className="w-full min-w-[960px] text-left text-sm text-white/90">
        <thead className="border-b border-white/10 bg-white/5 text-xs uppercase text-white/50">
          <tr>
            <th className="px-3 py-3 w-8" />
            <th className="px-3 py-3">Order ID</th>
            <th className="px-3 py-3">Customer</th>
            <th className="px-3 py-3">Amount</th>
            <th className="px-3 py-3">Payment</th>
            <th className="px-3 py-3">Status</th>
            <th className="px-3 py-3">Date</th>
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
            visibleOrders.map((o) => {
              const expanded = expandedId === o._id;
              const shipping = shipDraft?.id === o._id;
              const awb = awbFromTrackingUrl(o.trackingUrl);
              return (
                <Fragment key={o._id}>
                  <tr className="border-b border-white/5 align-top">
                    <td className="px-2 py-3">
                      <button
                        type="button"
                        onClick={() => setExpandedId(expanded ? null : o._id)}
                        className="rounded px-1.5 text-white/50 hover:bg-white/10 hover:text-white"
                        aria-expanded={expanded}
                        aria-label={expanded ? "Collapse order" : "Expand order"}
                      >
                        {expanded ? "▼" : "▶"}
                      </button>
                    </td>
                    <td className="min-w-[140px] px-3 py-3">
                      <div className="space-y-2">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-white/45">
                            Order #
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-semibold tabular-nums text-white">
                              {o.orderNumber ?? "—"}
                            </span>
                            {o.orderNumber ? (
                              <CopyTextButton value={o.orderNumber} label="Copy" />
                            ) : null}
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-white/45">
                            Internal ID
                          </p>
                          <p className="mt-0.5 break-all font-mono text-[10px] leading-relaxed text-white/55">
                            {o._id}
                          </p>
                          <CopyTextButton value={o._id} label="Copy ID" className="mt-1" />
                        </div>
                      </div>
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
                        value={shipping ? "Shipped" : o.orderStatus}
                        disabled={busyId === o._id}
                        onChange={(e) =>
                          void updateStatus(o._id, e.target.value as (typeof orderStatuses)[number])
                        }
                        className="rounded-lg border border-white/20 bg-black/30 px-2 py-1 text-xs text-white disabled:opacity-50"
                      >
                        {orderStatuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      {awb ? (
                        <p className="mt-1 font-mono text-[10px] text-white/45">AWB {awb}</p>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-white/60">
                      {new Date(o.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void removeOrder(o._id)}
                        disabled={busyId === o._id}
                        className="text-red-300 hover:underline disabled:opacity-50"
                      >
                        {busyId === o._id ? "Working…" : "Delete"}
                      </button>
                    </td>
                  </tr>
                  {expanded ? (
                    <tr className="border-b border-white/10 bg-white/[0.03]">
                      <td colSpan={8} className="px-4 py-4">
                        <div className="mb-6 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                          <h3 className="text-xs font-semibold uppercase tracking-wide text-white/45">
                            Order reference (Shiprocket / customer)
                          </h3>
                          <p className="mt-2 font-mono text-lg font-semibold tabular-nums text-[#F8C8DC]">
                            {o.orderNumber ?? "Pending assignment — refresh page"}
                          </p>
                          {o.orderNumber ? (
                            <CopyTextButton value={o.orderNumber} label="Copy order #" className="mt-2" />
                          ) : null}
                          {o.shiprocketOrderId ? (
                            <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-200/80">
                                Shiprocket order ID
                              </p>
                              <p className="mt-1 font-mono text-base font-semibold text-emerald-100">
                                {o.shiprocketOrderId}
                              </p>
                              <CopyTextButton
                                value={o.shiprocketOrderId}
                                label="Copy SR ID"
                                className="mt-2"
                              />
                              <p className="mt-2 text-[11px] leading-relaxed text-emerald-100/70">
                                AWB is created in Shiprocket when you book courier (Generate AWB). Paste
                                AWB here when marking order Shipped.
                              </p>
                            </div>
                          ) : null}
                          <p className="mt-3 text-[10px] uppercase tracking-wide text-white/40">Internal ID</p>
                          <p className="mt-1 break-all font-mono text-xs text-white/55">{o._id}</p>
                          <CopyTextButton value={o._id} label="Copy internal ID" className="mt-2" />
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                          <section>
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-white/45">
                              Shipping
                            </h3>
                            <p className="mt-2 text-sm text-white/85">{formatAddress(o.shippingAddress)}</p>
                            {o.email ? (
                              <p className="mt-2 text-xs text-white/55">Email: {o.email}</p>
                            ) : null}
                            {(o.razorpayOrderId || o.razorpayPaymentId) && (
                              <p className="mt-2 font-mono text-[10px] text-white/40">
                                {o.razorpayPaymentId ? `Pay ${o.razorpayPaymentId}` : ""}
                                {o.razorpayOrderId ? ` · RZP ${o.razorpayOrderId}` : ""}
                              </p>
                            )}
                            {o.shiprocketOrderId || o.shippingId ? (
                              <p className="mt-1 font-mono text-[10px] text-white/40">
                                SR {o.shiprocketOrderId ?? "—"}
                                {o.shippingId ? ` · ${o.shippingId}` : ""}
                              </p>
                            ) : (o.paymentStatus === "COD" || o.paymentStatus === "Paid") ? (
                              <div className="mt-3">
                                <p className="text-xs text-amber-200/90">Not in Shiprocket yet</p>
                                <button
                                  type="button"
                                  disabled={busyId === o._id}
                                  onClick={() => void syncShiprocket(o._id)}
                                  className="mt-2 rounded-full border border-[#F8C8DC]/40 px-3 py-1.5 text-xs font-semibold text-[#F8C8DC] hover:bg-[#F8C8DC]/10 disabled:opacity-50"
                                >
                                  {busyId === o._id ? "Sending…" : "Send to Shiprocket"}
                                </button>
                              </div>
                            ) : null}
                            {o.trackingUrl ? (
                              <a
                                href={o.trackingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-block text-xs text-[#F8C8DC] hover:underline"
                              >
                                Courier tracking link
                              </a>
                            ) : null}
                          </section>
                          <section>
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-white/45">
                              Items
                            </h3>
                            <ul className="mt-2 space-y-2 text-sm text-white/80">
                              {(o.items ?? []).map((item, i) => (
                                <li key={i} className="flex justify-between gap-4 border-b border-white/5 pb-2">
                                  <span>
                                    {item.name} × {item.quantity}
                                    {(item.nailShape || item.nailSize) && (
                                      <span className="block text-xs text-white/45">
                                        {[item.nailShape, item.nailSize].filter(Boolean).join(" · ")}
                                      </span>
                                    )}
                                  </span>
                                  <span className="shrink-0">{formatInr(item.price * item.quantity)}</span>
                                </li>
                              ))}
                            </ul>
                          </section>
                        </div>

                        {shipping || o.orderStatus === "Shipped" ? (
                          <div className="mt-6 rounded-xl border border-[#F8C8DC]/25 bg-[#F8C8DC]/5 p-4">
                            <p className="text-sm font-medium text-white">
                              {shipping ? "Mark as shipped" : "Update AWB & notify customer"}
                            </p>
                            <p className="mt-1 text-xs text-white/50">
                              Customer receives an email with AWB and a link to track on viluxora.in.
                            </p>
                            <div className="mt-3 flex flex-wrap items-end gap-3">
                              {shipping ? (
                                <>
                                  <label className="flex flex-col gap-1 text-xs text-white/55">
                                    AWB
                                    <input
                                      type="text"
                                      value={shipDraft!.awb}
                                      onChange={(e) =>
                                        setShipDraft({ id: o._id, awb: e.target.value })
                                      }
                                      placeholder="e.g. 123456789012"
                                      className="min-w-[200px] rounded-lg border border-white/20 bg-black/40 px-3 py-2 font-mono text-sm text-white"
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => void confirmShipped()}
                                    disabled={busyId === o._id}
                                    className="rounded-full bg-[#FF3E6C] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                                  >
                                    {busyId === o._id ? "Saving…" : "Ship & notify customer"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setShipDraft(null)}
                                    className="text-sm text-white/50 hover:text-white"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <ShippedAwbUpdate
                                  defaultAwb={awb ?? ""}
                                  busy={busyId === o._id}
                                  onSave={(awbVal) => void updateAwbOnly(o._id, awbVal)}
                                />
                              )}
                            </div>
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })
          )}
        </tbody>
      </table>
    </GlassPanel>
  );
}

function ShippedAwbUpdate({
  defaultAwb,
  busy,
  onSave,
}: {
  defaultAwb: string;
  busy: boolean;
  onSave: (awb: string) => void;
}) {
  const [awb, setAwb] = useState(defaultAwb);
  return (
    <>
      <label className="flex flex-col gap-1 text-xs text-white/55">
        AWB
        <input
          type="text"
          value={awb}
          onChange={(e) => setAwb(e.target.value)}
          placeholder="e.g. 123456789012"
          className="min-w-[200px] rounded-lg border border-white/20 bg-black/40 px-3 py-2 font-mono text-sm text-white"
        />
      </label>
      <button
        type="button"
        disabled={busy}
        onClick={() => onSave(awb)}
        className="rounded-full border border-white/25 px-4 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-50"
      >
        {busy ? "Sending…" : "Update AWB & email customer"}
      </button>
    </>
  );
}
