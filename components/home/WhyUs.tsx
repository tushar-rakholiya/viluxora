import { GlassPanel } from "@/components/ui/GlassPanel";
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

export function WhyUs() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center font-[family-name:var(--font-display)] text-3xl font-semibold text-[#2B2B2B] dark:text-white">
          Why Choose Vi.Luxora
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center font-[family-name:var(--font-ui)] text-[15px] leading-relaxed tracking-[0.01em] text-[#A82F60] sm:text-base">
          Premium press-ons engineered for sparkle that stays refined — never noisy.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <GlassPanel key={c.title} className="p-6">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#FF3E6C]/15 text-[#FF3E6C]">
                <Image
                  src={c.icon}
                  alt=""
                  width={26}
                  height={26}
                  className="h-[26px] w-[26px] object-contain"
                  priority={false}
                />
              </div>
              <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#2B2B2B] dark:text-white">
                {c.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#2B2B2B]/75 dark:text-white/75">
                {c.body}
              </p>
            </GlassPanel>
          ))}
        </div>
      </div>
    </section>
  );
}
