import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { formatInr } from "@/lib/format";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { vxPageShell } from "@/lib/storefront-classes";

type OrderRow = {
  _id: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: Date;
  trackingUrl?: string;
};

export default async function ProfilePage() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/profile");
  }

  let orders: OrderRow[] = [];

  try {
    const email = session.user.email?.toLowerCase();
    const raw = await prisma.order.findMany({
      where: {
        OR: [{ userId: session.user.id }, ...(email ? [{ email }] : [])],
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    orders = raw.map((o) => ({
      _id: o.id,
      totalAmount: o.totalAmount,
      paymentStatus: o.paymentStatus,
      orderStatus: o.orderStatus,
      createdAt: o.createdAt,
      trackingUrl: o.trackingUrl ?? undefined,
    }));
  } catch {
    orders = [];
  }

  return (
    <div className={`${vxPageShell} py-12`}>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="vx-glass-saas rounded-3xl p-6 shadow-lg shadow-violet-900/10 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6aa0]">Account</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#3f3558] sm:text-4xl">
            Your profile
          </h1>
          <p className="mt-3 text-sm text-[#3f3558]/75">
            <span className="font-medium">{session.user.name}</span>
            {" · "}
            <span className="font-medium">{session.user.email}</span>
            {session.user.phone ? (
              <>
                {" · "}
                <span className="font-medium" title="Mobile on file">
                  {session.user.phone}
                </span>
              </>
            ) : null}
          </p>
        </div>

        <GlassPanel strong className="mt-10 p-6 sm:p-8">
          <h2 className="font-semibold text-[#3f3558]">Orders</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-[#3f3558]/65">
              No orders yet.{" "}
              <Link href="/shop" className="text-[#FF3E6C] underline">
                Start shopping
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-white/30">
              {orders.map((o) => (
                <li
                  key={o._id}
                  className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-mono text-xs text-[#3f3558]/50">{o._id}</p>
                    <p className="text-sm text-[#3f3558]/80">
                      {formatInr(o.totalAmount)} · {o.paymentStatus} · {o.orderStatus}
                    </p>
                    <p className="text-xs text-[#3f3558]/55">
                      {new Date(o.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>
                  {o.trackingUrl ? (
                    <a
                      href={o.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[#FF3E6C] hover:underline"
                    >
                      Track shipment
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </GlassPanel>
      </div>
    </div>
  );
}
