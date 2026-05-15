import { Button } from "@/components/ui/Button";
import { vxPageShell } from "@/lib/storefront-classes";

type SearchParams = { orderId?: string };

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const id = sp.orderId;

  return (
    <div className={`${vxPageShell} py-20`}>
          <div className="mx-auto max-w-lg px-4 text-center sm:px-6">
            <div className="rounded-3xl border border-black/10 bg-white p-10 shadow-sm">
              <p className="text-4xl" aria-hidden>
                âœ¦
              </p>
              <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#3f3558]">
                Thank you
              </h1>
              <p className="mt-3 text-[#3f3558]/75">
                Your payment was received. We&apos;re preparing your Vi.Luxora order
                {id ? (
                  <>
                    {" "}
                    <span className="font-mono text-sm">({id})</span>
                  </>
                ) : null}
                . Check your email for order ID and AWB when shipping is booked.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Button href="/shop">Keep shopping</Button>
                {id ? (
                  <Button
                    href={`/track-order?orderId=${encodeURIComponent(id)}`}
                    variant="secondary"
                  >
                    Track this order
                  </Button>
                ) : (
                  <Button href="/track-order" variant="secondary">
                    Track order
                  </Button>
                )}
                <Button href="/profile" variant="ghost">
                  View orders
                </Button>
              </div>
            </div>
          </div>
        </div>
  );
}

