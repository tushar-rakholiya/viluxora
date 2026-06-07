import type { TrackShiprocketPayload } from "@/lib/track-order-api";
import { shiprocketTrackingUrlFromAwb } from "@/lib/shiprocket-tracking-url";

function TrackingTimeline({
  activities,
  currentStatus,
}: {
  activities: TrackShiprocketPayload["activities"];
  currentStatus?: string;
}) {
  if (!activities.length && !currentStatus) {
    return (
      <p className="text-sm text-[#3f3558]/65">
        Live scan updates will appear here when the courier registers them with Shiprocket.
      </p>
    );
  }

  return (
    <ul className="space-y-0">
      {currentStatus ? (
        <li className="border-l-2 border-[#FF3E6C] pl-5 pb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF3E6C]">Current</p>
          <p className="mt-1 text-sm font-medium text-[#3f3558]">{currentStatus}</p>
        </li>
      ) : null}
      {activities.map((a, i) => (
        <li
          key={`${a.date}-${i}`}
          className="relative border-l-2 border-[#e8e4ef] pl-5 pb-6 last:pb-0"
        >
          <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-[#d4cfe8]" />
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#9a92b0]">
            {a.date || "Update"}
          </p>
          <p className="mt-1 text-sm font-medium text-[#3f3558]">{a.activity}</p>
          {a.location ? <p className="mt-0.5 text-xs text-[#5b5470]/80">{a.location}</p> : null}
        </li>
      ))}
    </ul>
  );
}

/** AWB + Shiprocket link, optional live timeline, and on-site tracking embed. */
export function ShiprocketTrackPanel({
  awb,
  shiprocket,
  trackingUrl,
  showEmbed = true,
}: {
  awb: string;
  shiprocket?: TrackShiprocketPayload;
  trackingUrl?: string;
  showEmbed?: boolean;
}) {
  const href = trackingUrl ?? shiprocketTrackingUrlFromAwb(awb);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#ece8f4] bg-[#faf8fc] px-4 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7c6aa0]">
          AWB number
        </p>
        <p className="mt-1 font-mono text-base font-semibold text-[#3f3558]">{awb}</p>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex text-sm font-semibold text-[#FF3E6C] underline-offset-4 hover:underline"
        >
          Open on Shiprocket →
        </a>
      </div>

      {shiprocket?.etd ? (
        <p className="text-sm text-[#5b5470]/85">Estimated delivery: {shiprocket.etd}</p>
      ) : null}

      {shiprocket ? (
        <section>
          <h3 className="text-sm font-semibold text-[#3f3558]">Courier journey</h3>
          <div className="mt-4">
            <TrackingTimeline
              activities={shiprocket.activities}
              currentStatus={shiprocket.currentStatus}
            />
          </div>
        </section>
      ) : null}

      {showEmbed ? (
        <section>
          <h3 className="text-sm font-semibold text-[#3f3558]">Live tracking</h3>
          <p className="mt-1 text-xs text-[#5b5470]/75">
            Powered by Shiprocket — updates appear here as your parcel moves.
          </p>
          <iframe
            src={href}
            title={`Track AWB ${awb}`}
            className="mt-4 h-[min(480px,70vh)] w-full rounded-xl border border-[#ece8f4] bg-white"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      ) : null}
    </div>
  );
}
