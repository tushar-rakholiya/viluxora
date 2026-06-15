import Image from "next/image";

const cards = [
  {
    title: "Salon Finish",
    body: "Carefully crafted surfaces and curves that read luxe on camera and in person.",
    icon: "/why-us-icons/salon-finish.png",
  },
  {
    title: "Saves Time",
    body: "Press, glow, go — no drying time, no salon appointments on your calendar.",
    icon: "/why-us-icons/saves-time.png",
  },
  {
    title: "Reusable",
    body: "Designed for multiple wears with gentle removal when you follow our prep guide.",
    icon: "/why-us-icons/reusable.png",
  },
  {
    title: "Skin Safe",
    body: "Thoughtful materials and finishes chosen for comfortable everyday wear.",
    icon: "/why-us-icons/skin-safe.png",
  },
];

const iconClass =
  "h-[26px] w-[26px] object-contain [filter:brightness(0)_saturate(100%)_invert(24%)_sepia(98%)_saturate(6385%)_hue-rotate(320deg)_brightness(95%)_contrast(95%)]";

export function WhyUs() {
  return (
    <section className="bg-[#fafafa] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="vx-roboto-semibold text-center text-3xl text-[#2B2B2B]">
          Why Choose Vi.Luxora
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center font-[family-name:var(--font-ui)] text-[15px] leading-relaxed tracking-[0.01em] text-[#A82F60] sm:text-base">
          Premium press-ons engineered for sparkle that stays refined — never noisy.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <div
              key={c.title}
              className="rounded-[20px] bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.03]"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#FF3E6C]/15">
                <Image src={c.icon} alt="" width={26} height={26} className={iconClass} />
              </div>
              <h3 className="vx-roboto-semibold text-xl text-[#2B2B2B]">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#2B2B2B]/75">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
