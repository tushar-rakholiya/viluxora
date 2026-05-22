import Image from "next/image";
import { vxPageShell } from "@/lib/storefront-classes";

export const metadata = {
  title: "About us",
  description: "Vi.Luxora — premium press-on nail art, crafted for everyday luxury.",
};

export default function AboutPage() {
  return (
    <div
      className={`${vxPageShell} min-h-dvh font-[family-name:var(--font-about-roman)]`}
      data-skip-auto-reveal
    >
        <section className="w-full">
          <div className="w-full">
            <div className="relative w-full overflow-hidden">
              <div className="relative w-full aspect-[1080/484] min-h-[160px] sm:min-h-[200px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/about/about-hero.jpeg"
                  alt="About us"
                  className="absolute inset-0 h-full w-full object-cover object-center"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1080px] px-4 pb-4 pt-10 sm:px-6 sm:pb-6 sm:pt-14">
          <h2 className="text-center font-[family-name:var(--font-about-roman)] text-4xl text-[#1a1a1a] underline underline-offset-[10px]">
            Vi.luxora
          </h2>
        </section>

        <section className="mx-auto w-full max-w-[1080px] px-4 pb-12 pt-6 sm:px-6 sm:pb-16">
          <div className="grid gap-8 md:grid-cols-[289px_1fr] md:items-start md:gap-14">
            <div className="mx-auto md:mx-0">
              <Image
                src="/about/nails-left-hq.png"
                alt=""
                width={289}
                height={435}
                className="h-[435px] w-[289px] rounded-sm object-cover shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
                sizes="(max-width: 768px) 100vw, 289px"
                loading="lazy"
                quality={82}
              />
            </div>

            <div className="mx-auto max-w-[640px] text-[#1a1a1a] md:mx-0">
              <p className="font-[family-name:var(--font-about-roman)] text-[22px] leading-[1.35] tracking-[0.01em] sm:text-[24px] md:text-[28px]">
                At Vi.luxora, we believe beauty lies in the details — and your nails are no exception.
                <br />
                <br />
                We create handcrafted press-on nails designed to reflect your personality, your mood, and your moment.
                <br />
                <br />
                Whether you&apos;re a college girl expressing your style, a bride preparing for your special day, or someone
                who simply loves luxury — Vi.luxora is made for you.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1080px] px-4 pb-6 sm:px-6 sm:pb-10">
          <h2 className="text-center font-[family-name:var(--font-about-roman)] text-4xl text-[#1a1a1a] underline underline-offset-[10px]">
            Our Story
          </h2>
        </section>

        <section className="mx-auto w-full max-w-[1080px] px-4 pb-14 sm:px-6 sm:pb-20">
          <div className="grid gap-8 md:grid-cols-[1fr_289px] md:items-start md:gap-14">
            <div className="order-2 mx-auto max-w-[640px] text-[#1a1a1a] md:order-1 md:mx-0">
              <p className="font-[family-name:var(--font-about-roman)] text-[22px] leading-[1.35] tracking-[0.01em] sm:text-[24px] md:text-[28px]">
                Vi.luxora was born from a vision to make luxury nail art accessible, personal, and unforgettable.
                <br />
                <br />
                Every set at Vi.luxora is not just made…
                <br />
                it’s thoughtfully crafted to match your unique vibe.
                <br />
                <br />
                Because we believe —
                <br />
                your nails should never look ordinary.
              </p>
            </div>

            <div className="order-1 mx-auto md:order-2 md:mx-0">
              <Image
                src="/about/salon-right-hq.png"
                alt=""
                width={289}
                height={435}
                className="h-[435px] w-[289px] rounded-sm object-cover shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
                sizes="(max-width: 768px) 100vw, 289px"
                loading="lazy"
                quality={82}
              />
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1080px] px-4 pb-14 sm:px-6 sm:pb-20">
          <div className="bg-[#efd3de] px-6 py-10 sm:px-12 sm:py-12">
            <h2 className="text-center font-[family-name:var(--font-about-roman)] text-4xl text-[#1a1a1a] underline underline-offset-[10px]">
              What Makes Us Different
            </h2>

            <div className="mx-auto mt-10 max-w-3xl space-y-10">
              <div className="grid grid-cols-[70px_1fr] gap-6">
                <Image
                  src="/about/icons/fingernail.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                  loading="lazy"
                  quality={85}
                />
                <div>
                  <p className="font-[family-name:var(--font-about-roman)] text-2xl text-[#1a1a1a]">
                    Handcrafted Perfection
                  </p>
                  <p className="mt-1 text-[10px] tracking-[0.28em] text-[#1a1a1a]/70">
                    EVERY NAIL SET IS CAREFULLY DESIGNED WITH ATTENTION TO THE SMALLEST DETAIL.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-[70px_1fr] gap-6">
                <Image
                  src="/about/icons/nail-polish.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                  loading="lazy"
                  quality={85}
                />
                <div>
                  <p className="font-[family-name:var(--font-about-roman)] text-2xl text-[#1a1a1a]">
                    Fully Customizable
                  </p>
                  <p className="mt-1 text-[10px] tracking-[0.28em] text-[#1a1a1a]/70">
                    YOUR DESIGN, YOUR COLORS, YOUR STYLE — EXACTLY HOW YOU WANT IT.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-[70px_1fr] gap-6">
                <Image
                  src="/about/icons/nail.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                  loading="lazy"
                  quality={85}
                />
                <div>
                  <p className="font-[family-name:var(--font-about-roman)] text-2xl text-[#1a1a1a]">
                    Perfect for Every Occasion
                  </p>
                  <p className="mt-1 text-[10px] tracking-[0.28em] text-[#1a1a1a]/70">
                    BECAUSE EVERY OCCASION DESERVES A TOUCH OF ELEGANCE.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-[70px_1fr] gap-6">
                <Image
                  src="/about/icons/art-and-design.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                  loading="lazy"
                  quality={85}
                />
                <div>
                  <p className="font-[family-name:var(--font-about-roman)] text-2xl text-[#1a1a1a]">
                    Innovative Designs
                  </p>
                  <p className="mt-1 text-[10px] tracking-[0.28em] text-[#1a1a1a]/70">
                    INNOVATIVE DESIGNS THAT GO BEYOND TRENDS AND DEFINE YOUR STYLE.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 flex justify-center">
            <div className="w-full max-w-3xl border border-[#7a1d58] px-4 py-5 text-center">
              <p className="font-[family-name:var(--font-about-roman)] text-2xl tracking-wide text-[#7a1d58]">
                DM OR WHATSAPP TO CUSTOMIZE YOUR SET!!
              </p>
            </div>
          </div>
        </section>
    </div>
  );
}
