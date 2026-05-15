import { Suspense } from "react";
import { TrackOrderClient } from "@/components/track/TrackOrderClient";

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="vx-storefront-shell flex min-h-[50vh] items-center justify-center px-4 py-20">
          <p className="text-sm text-[#3f3558]/65">Loading tracking…</p>
        </div>
      }
    >
      <TrackOrderClient />
    </Suspense>
  );
}
