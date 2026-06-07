import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { formatInr } from "@/lib/format";
import { awbFromTrackingUrl } from "@/lib/awb-from-tracking-url";
import { vxPageShell } from "@/lib/storefront-classes";
import { OrderStatusTimeline } from "@/components/profile/OrderStatusTimeline";
import { backfillMissingOrderNumbers } from "@/lib/order-number";
import type { OrderItem } from "@prisma/client";

type ShippingAddr = {
  fullName?: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
};

type OrderRow = {
  _id: string;
  orderNumber?: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: Date;
  trackingUrl?: string;
  shippingAddress: ShippingAddr | null;
  items: Pick<OrderItem, "id" | "name" | "quantity" | "price" | "image" | "nailShape" | "nailSize">[];
};

function shortOrderRef(id: string) {
  if (id.length <= 10) return id;
  return `…${id.slice(-8)}`;
}

function customerOrderId(o: { _id: string; orderNumber?: string }) {
  return o.orderNumber?.trim() || o._id;
}

function formatOrderedAt(d: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

export default async function ProfilePage() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/profile");
  }

  let orders: OrderRow[] = [];

  try {
    await backfillMissingOrderNumbers();
    const email = session.user.email?.toLowerCase();
    const raw = await prisma.order.findMany({
      where: {
        OR: [{ userId: session.user.id }, ...(email ? [{ email }] : [])],
      },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        items: {
          select: {
            id: true,
            name: true,
            quantity: true,
            price: true,
            image: true,
            nailShape: true,
            nailSize: true,
          },
        },
      },
    });
    orders = raw.map((o) => {
      const addr = o.shippingAddress as ShippingAddr | null;
      return {
        _id: o.id,
        orderNumber: o.orderNumber ?? undefined,
        totalAmount: o.totalAmount,
        paymentStatus: o.paymentStatus,
        orderStatus: o.orderStatus,
        createdAt: o.createdAt,
        trackingUrl: o.trackingUrl ?? undefined,
        shippingAddress: addr && typeof addr === "object" ? addr : null,
        items: o.items,
      };
    });
  } catch {
    orders = [];
  }

  return (
    <div className={`${vxPageShell} min-h-[70vh] bg-[#faf9fb] py-10 sm:py-14`}>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-[#ece8f4] pb-8">
          <p className="vx-roboto-semibold text-xs uppercase tracking-[0.22em] text-[#7c6aa0]">Account</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[#3f3558] sm:text-4xl">
            Your profile
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#534a68]">
            <span className="font-semibold text-[#3f3558]">{session.user.name}</span>
            <span className="text-[#c4bdd8]"> · </span>
            <span>{session.user.email}</span>
            {session.user.phone ? (
              <>
                <span className="text-[#c4bdd8]"> · </span>
                <span title="Mobile on file">{session.user.phone}</span>
              </>
            ) : null}
          </p>
        </header>

        <section className="pt-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#3f3558]">
                Your orders
              </h2>
              <p className="mt-1 text-sm text-[#5b5470]/80">Track shipments and review what you bought.</p>
            </div>
            <Link
              href="/track-order"
              className="text-sm font-semibold text-[#FF3E6C] underline-offset-4 hover:underline"
            >
              Track another order →
            </Link>
          </div>

          {orders.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-dashed border-[#e8e4ef] bg-white/60 px-6 py-10 text-center text-sm text-[#5b5470]/85">
              No orders yet.{" "}
              <Link href="/shop" className="font-semibold text-[#FF3E6C] hover:underline">
                Browse the shop
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-8 space-y-8">
              {orders.map((o) => {
                const awb = awbFromTrackingUrl(o.trackingUrl);
                const publicOrderId = customerOrderId(o);
                const trackHref = awb
                  ? `/track-order?orderId=${encodeURIComponent(publicOrderId)}&awb=${encodeURIComponent(awb)}`
                  : `/track-order?orderId=${encodeURIComponent(publicOrderId)}`;

                return (
                <li
                  key={o._id}
                  className="overflow-hidden rounded-2xl border border-[#ece8f4] bg-white"
                >
                  <div className="border-b border-[#f5f2fa] bg-gradient-to-r from-[#fff8fb] to-white px-5 py-4 sm:flex sm:items-start sm:justify-between sm:px-6">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a92b0]">
                        Order ID
                      </p>
                      <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#3f3558]">
                        {publicOrderId}
                      </p>
                      {o.orderNumber ? (
                        <p className="mt-1 text-[10px] text-[#9a92b0]">
                          Use this number on Shiprocket and when tracking your order.
                        </p>
                      ) : (
                        <p className="mt-1 font-mono text-[10px] text-[#9a92b0]">
                          Ref {shortOrderRef(o._id)}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-[#5b5470]/75">{formatOrderedAt(o.createdAt)}</p>
                      {awb ? (
                        <p className="mt-3 text-xs text-[#5b5470]/85">
                          <span className="font-semibold uppercase tracking-wider text-[#7c6aa0]">
                            AWB{" "}
                          </span>
                          <span className="font-mono font-semibold text-[#3f3558]">{awb}</span>
                        </p>
                      ) : null}
                    </div>
                    <div className="mt-4 text-left sm:mt-0 sm:text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a92b0]">Total</p>
                      <p className="mt-1 text-2xl font-semibold tabular-nums text-[#3f3558]">
                        {formatInr(o.totalAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-4 sm:px-6">
                    <OrderStatusTimeline paymentStatus={o.paymentStatus} orderStatus={o.orderStatus} />
                  </div>

                  {o.shippingAddress ? (
                    <div className="border-t border-[#f5f2fa] px-5 py-4 sm:px-6">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5b5470]/55">
                        Ship to
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#3f3558]">
                        <span className="font-semibold">{o.shippingAddress.fullName ?? "—"}</span>
                        {o.shippingAddress.phone ? (
                          <span className="text-[#5b5470]"> · {o.shippingAddress.phone}</span>
                        ) : null}
                        <br />
                        <span className="text-[#534a68]">
                          {[
                            o.shippingAddress.addressLine1,
                            o.shippingAddress.addressLine2,
                            [o.shippingAddress.city, o.shippingAddress.state, o.shippingAddress.pincode]
                              .filter(Boolean)
                              .join(", "),
                            o.shippingAddress.country,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </p>
                    </div>
                  ) : null}

                  <div className="border-t border-[#f5f2fa] px-5 py-4 sm:px-6">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5b5470]/55">Items</p>
                    <ul className="mt-3 divide-y divide-[#f0ecf8]">
                      {o.items.map((it) => (
                        <li key={it.id} className="flex gap-3 py-3 first:pt-0">
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#FFF3F8] ring-1 ring-[#f0ecf8]">
                            {it.image?.startsWith("/") ? (
                              <Image
                                src={it.image}
                                alt=""
                                fill
                                className="object-cover"
                                sizes="64px"
                              />
                            ) : it.image ? (
                              // eslint-disable-next-line @next/next/no-img-element -- remote order snapshots; avoid remotePatterns churn
                              <img src={it.image} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] text-[#c4bdd8]">
                                —
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-[#3f3558]">{it.name}</p>
                            <p className="mt-0.5 text-xs text-[#5b5470]/80">
                              Qty {it.quantity} · {formatInr(it.price)} each ·{" "}
                              <span className="font-semibold text-[#3f3558]">
                                {formatInr(it.price * it.quantity)}
                              </span>
                            </p>
                            {(it.nailShape || it.nailSize) && (
                              <p className="mt-1 text-[11px] text-[#7c6aa0]">
                                {[it.nailShape, it.nailSize].filter(Boolean).join(" · ")}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-[#f5f2fa] bg-[#faf8fc]/80 px-5 py-4 sm:px-6">
                    <Link
                      href={trackHref}
                      className="inline-flex items-center justify-center rounded-full bg-[#FF3E6C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-pink-500/20 transition hover:brightness-105"
                    >
                      {awb ? "Track with AWB" : "Track this order"}
                    </Link>
                    {o.trackingUrl ? (
                      <a
                        href={o.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-[#FF3E6C] underline-offset-4 hover:underline"
                      >
                        Shiprocket →
                      </a>
                    ) : null}
                  </div>
                </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
