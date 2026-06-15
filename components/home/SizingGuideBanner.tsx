import Image from "next/image";
import { WHATSAPP_HREF } from "@/lib/site";

const sizeMessage = encodeURIComponent("Hi Vi.Luxora! I need help choosing my press-on nail size.");

export function SizingGuideBanner() {
  return (
    <section className="bg-white py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[20px] bg-[#DC2653] px-6 py-10 sm:px-10 sm:py-12 md:flex md:items-center md:justify-between md:gap-10 md:px-14">
          <div className="relative z-[1] max-w-xl text-white">
            <h2 className="vx-roboto-semibold text-2xl underline decoration-white/90 underline-offset-4 sm:text-3xl md:text-4xl">
              Worried About Sizing?
            </h2>
            <p className="mt-5 font-[family-name:var(--font-ui)] text-sm leading-relaxed text-white/95 sm:text-base">
              Not Sure Which Size To Choose? Follow Our Simple Sizing Guide To Find The Perfect Fit
              And Enjoy A Comfortable, Salon-Quality Look Every Time.
            </p>
            <p className="mt-6 text-sm text-white/95 sm:text-base">
              Still Confuse??{" "}
              <a
                href={`${WHATSAPP_HREF}?text=${sizeMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-4 transition hover:text-white"
              >
                Ask About Size
              </a>
            </p>
          </div>

          <div className="relative z-[1] mt-8 flex shrink-0 justify-center md:mt-0 md:justify-end">
            <div className="relative h-28 w-28 sm:h-32 sm:w-32 md:h-36 md:w-36">
              <Image
                src="/home/sizing-ruler-icon.png"
                alt=""
                fill
                className="object-contain brightness-0 invert"
                sizes="144px"
                unoptimized
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
