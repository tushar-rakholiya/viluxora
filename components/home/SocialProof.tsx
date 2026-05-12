import Image from "next/image";
import { unstable_noStore as noStore } from "next/cache";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { INSTAGRAM_URL, INSTAGRAM_HANDLE } from "@/lib/site";
import { prisma } from "@/lib/prisma";

const fallbackTiles = [
  { src: "/home/social/tile-1.png", alt: "Press-on nails" },
  { src: "/home/social/tile-2.png", alt: "Press-on nails" },
  { src: "/home/social/tile-3.png", alt: "Press-on nails" },
  { src: "/home/social/tile-4.png", alt: "Press-on nails" },
];

export async function SocialProof() {
  noStore();
  let tiles = fallbackTiles;
  try {
    const rows = await prisma.homeSocialTile.findMany({ orderBy: { slot: "asc" } });
    if (rows.length) {
      const map = new Map(rows.map((r) => [r.slot, { src: r.image, alt: r.alt || "Press-on nails" }] as const));
      tiles = fallbackTiles.map((f, idx) => map.get(idx + 1) ?? f);
    }
  } catch {
    tiles = fallbackTiles;
  }

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex text-xs font-semibold uppercase tracking-[0.22em] text-[#A82F60] transition hover:text-[#A82F60]"
            >
              <span className="relative">
                {INSTAGRAM_HANDLE}
                <span className="absolute -bottom-1 left-0 h-[2px] w-full origin-left scale-x-0 rounded-full bg-[#A82F60] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />
              </span>
            </a>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
              The Vi.Luxora Edit
            </h2>
            <p className="mt-3 max-w-xl font-[family-name:var(--font-ui)] text-sm leading-relaxed text-[#666666] sm:text-base">
              Curated nail moments from our luxury collection
            </p>
          </div>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-[14px] bg-[#FF3E6C] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(255,62,108,0.28)] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#FF3E6C] hover:shadow-[0_14px_36px_rgba(255,62,108,0.35)]"
          >
            Follow on Instagram
          </a>
        </div>

        <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
          {tiles.map((tile) => (
            <GlassPanel
              key={tile.src}
              className="w-[72vw] shrink-0 snap-center overflow-hidden p-0 sm:w-[44vw] lg:w-auto"
            >
              <div className="relative aspect-square">
                <Image
                  src={tile.src}
                  alt={tile.alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 70vw, 25vw"
                  unoptimized={tile.src.startsWith("http")}
                  referrerPolicy={tile.src.startsWith("http") ? "no-referrer" : undefined}
                />
              </div>
            </GlassPanel>
          ))}
        </div>
      </div>
    </section>
  );
}
