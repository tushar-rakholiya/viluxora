/**
 * Homepage trust strip — four columns with icons + captions on white.
 * Icons use Unicode (emoji / stars) so they always render without image files in `public/`.
 * To use custom PNGs instead, add files under `public/home/trust/` and switch `KIND` to `"image"`.
 */
const ITEMS = [
  {
    title: "SALON FINISHING",
    subtitle: "IN JUST 10–12 MIN",
    alt: "Salon-quality manicure finish in minutes",
    kind: "emoji" as const,
    emoji: "💅",
  },
  {
    title: "FREE SHIPPING",
    subtitle: "ALL INDIA DELIVERY",
    alt: "Free shipping across India",
    kind: "emoji" as const,
    emoji: "🚚",
  },
  {
    title: "REUSABLE",
    subtitle: "WEAR AGAIN",
    alt: "Reusable press-on nails",
    kind: "emoji" as const,
    emoji: "♻️",
  },
  {
    title: "5 STAR REVIEW",
    subtitle: "CUSTOMER FAVORITE",
    alt: "Five-star customer reviews",
    kind: "stars" as const,
  },
] as const;

function TrustIcon({ item }: { item: (typeof ITEMS)[number] }) {
  const box =
    "mb-3 flex h-[72px] w-[72px] items-center justify-center sm:mb-4 sm:h-[88px] sm:w-[88px] md:h-[100px] md:w-[100px]";

  if (item.kind === "stars") {
    return (
      <div className={box} aria-hidden>
        <span
          className="tracking-tight text-[clamp(1.25rem,4.5vw,1.75rem)] leading-none text-[#FF3E6C]"
          aria-hidden
        >
          ★★★★★
        </span>
      </div>
    );
  }

  return (
    <div className={box}>
      <span
        className="select-none text-[clamp(2.25rem,7vw,3rem)] leading-none"
        role="img"
        aria-label={item.alt}
      >
        {item.emoji}
      </span>
    </div>
  );
}

export function TrustBar() {
  return (
    <section className="w-full bg-white py-8 sm:py-10 md:py-11" aria-labelledby="vx-trust-strip-heading">
      <div className="mx-auto w-full max-w-none px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-20">
        <h2 id="vx-trust-strip-heading" className="sr-only">
          Why customers choose Vi.Luxora
        </h2>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 md:grid-cols-4 md:gap-y-0">
          {ITEMS.map((item) => (
            <li key={item.title} className="flex flex-col items-center text-center">
              <TrustIcon item={item} />
              <p className="font-[family-name:var(--font-roboto)] text-[11px] font-bold uppercase leading-snug tracking-[0.12em] text-black sm:text-xs md:text-[13px]">
                {item.title}
              </p>
              <p className="mt-1.5 font-[family-name:var(--font-roboto)] text-[9px] font-medium uppercase leading-snug tracking-[0.18em] text-[#7c2d44] sm:text-[10px] md:text-[11px]">
                {item.subtitle}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
