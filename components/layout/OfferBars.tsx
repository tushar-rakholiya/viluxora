"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

type Offer = {
  id: string;
  placement: "TOP" | "SECONDARY";
  text: string;
  href: string | null;
  sortOrder: number;
};

async function fetchOffers(placement: "TOP" | "SECONDARY"): Promise<Offer[]> {
  const res = await fetch(`/api/offers?placement=${placement}`, { cache: "no-store" });
  if (!res.ok) return [];
  const data = (await res.json()) as { offers?: Offer[] };
  return Array.isArray(data.offers) ? data.offers : [];
}

const offerFontClass = "font-[family-name:var(--font-roboto)] font-semibold text-white";

function OfferText({ offer }: { offer: Offer }) {
  const content = <span className={`${offerFontClass} tracking-wide`}>{offer.text}</span>;

  if (offer.href) {
    return (
      <Link href={offer.href} className="underline-offset-4 transition hover:text-white/95 hover:underline">
        {content}
      </Link>
    );
  }

  return content;
}

export function TopOfferBar() {
  const reduceMotion = useReducedMotion();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    let alive = true;
    void fetchOffers("TOP").then((o) => {
      if (!alive) return;
      setOffers(o);
      setIdx(0);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (offers.length <= 1) return;
    const t = window.setInterval(() => setIdx((v) => (v + 1) % offers.length), 2400);
    return () => window.clearInterval(t);
  }, [offers.length]);

  const active = offers[idx];
  if (!active) return null;

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#FF3E6C] py-2.5 text-white shadow-[0_10px_24px_rgba(255,62,108,0.18)] ${offerFontClass}`}
    >
      <div className="pointer-events-none absolute inset-y-0 left-[-20%] w-[40%] bg-gradient-to-r from-white/25 to-transparent opacity-40 blur-2xl" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative text-center text-[12px] sm:text-[13px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="whitespace-nowrap"
            >
              <OfferText offer={active} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function SecondaryOfferLine({ o }: { o: Offer }) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap ${offerFontClass}`}>
      {o.href ? (
        <Link
          href={o.href}
          className="tracking-wide underline-offset-4 transition hover:text-white/95 hover:underline"
        >
          {o.text}
        </Link>
      ) : (
        <span className="tracking-wide">{o.text}</span>
      )}
      <span aria-hidden className="text-white/75">
        •
      </span>
    </span>
  );
}

export function SecondaryOfferBar() {
  const reduceMotion = useReducedMotion();
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    let alive = true;
    void fetchOffers("SECONDARY").then((o) => {
      if (!alive) return;
      setOffers(o);
    });
    return () => {
      alive = false;
    };
  }, []);

  /** Repeat admin offers in sort order so the strip feels full; two identical groups + -50% scroll = seamless loop. */
  const { segmentCycles, durationSec } = useMemo(() => {
    const n = offers.length;
    if (n === 0) return { segmentCycles: 0, durationSec: 40 };
    const cycles = Math.max(22, Math.ceil(40 / n));
    const units = cycles * n;
    const durationSec = Math.min(110, Math.max(28, Math.round(units * 2.65)));
    return { segmentCycles: cycles, durationSec };
  }, [offers]);

  if (offers.length === 0) return null;

  if (reduceMotion) {
    return (
      <div
        className={`relative isolate w-full overflow-hidden bg-[#FF3E6C] text-white shadow-[0_10px_24px_rgba(255,62,108,0.16)] ${offerFontClass}`}
      >
        <div className="bg-[#FF3E6C] px-4 py-2.5 text-center text-[12px] sm:text-[13px]">
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 tracking-wide">
            {offers.map((o) => (
              <SecondaryOfferLine key={o.id} o={o} />
            ))}
          </p>
        </div>
      </div>
    );
  }

  const segment = (keyPrefix: string) =>
    Array.from({ length: segmentCycles }, (_, cycle) =>
      offers.map((o, j) => <SecondaryOfferLine key={`${keyPrefix}-${o.id}-${cycle}-${j}`} o={o} />)
    ).flat();

  return (
    <div
      className={`relative isolate w-full overflow-hidden bg-[#FF3E6C] text-white shadow-[0_10px_24px_rgba(255,62,108,0.16)] ${offerFontClass}`}
    >
      <div className="overflow-hidden bg-[#FF3E6C]">
        <div className={`vx-marquee bg-[#FF3E6C] py-2.5 text-[12px] sm:text-[13px] ${offerFontClass}`}>
          <div
            className="vx-marquee-track"
            style={{ "--vx-marquee-duration": `${durationSec}s` } as React.CSSProperties}
          >
            <div className="vx-marquee-group" aria-label="Offers">
              {segment("a")}
            </div>
            <div className="vx-marquee-group" aria-hidden>
              {segment("b")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
