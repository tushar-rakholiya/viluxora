/** Payment + fulfillment timeline — Placed → Shipped → Paid → Delivered (admin-linked). */
export function OrderStatusTimeline({
  paymentStatus,
  orderStatus,
}: {
  paymentStatus: string;
  orderStatus: string;
}) {
  const paid = paymentStatus === "Paid";
  const shipped = orderStatus === "Shipped" || orderStatus === "Delivered";
  const delivered = orderStatus === "Delivered";
  const failed = paymentStatus === "Failed";

  const steps = [
    { key: "placed", label: "Placed", done: true },
    { key: "shipped", label: "Shipped", done: shipped },
    { key: "paid", label: "Paid", done: paid && !failed },
    { key: "delivered", label: "Delivered", done: delivered },
  ] as const;

  if (failed) {
    return (
      <div className="mt-3 rounded-xl border border-red-200 bg-red-50/80 px-3 py-2 text-xs font-medium text-red-800">
        Payment failed — contact support if you were charged.
      </div>
    );
  }

  return (
    <div className="mt-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5b5470]/55">Progress</p>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {steps.map((s, i) => (
          <div key={s.key} className="flex flex-col items-center text-center">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${
                s.done
                  ? "bg-[#FF3E6C] text-white shadow-sm shadow-pink-500/20"
                  : "border-2 border-[#e8e4ef] bg-white text-[#b8b0c8]"
              }`}
            >
              {s.done ? "✓" : i + 1}
            </div>
            <span
              className={`mt-2 text-[10px] font-semibold uppercase leading-tight tracking-wide ${
                s.done ? "text-[#3f3558]" : "text-[#a8a0bc]"
              }`}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 rounded-lg bg-[#faf8fc] px-3 py-2 text-xs text-[#5b5470]/90">
        <span className="font-semibold text-[#3f3558]">Payment</span>: {paymentStatus}
        <span className="mx-2 text-[#d4cfe8]">·</span>
        <span className="font-semibold text-[#3f3558]">Fulfillment</span>: {orderStatus}
      </p>
    </div>
  );
}
