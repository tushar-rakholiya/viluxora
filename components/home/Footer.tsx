import Link from "next/link";
import { WHATSAPP_HREF, INSTAGRAM_URL, INSTAGRAM_HANDLE } from "@/lib/site";
import { SiteBrandLogo } from "@/components/layout/SiteBrandLogo";
import { FooterNewsletter } from "@/components/home/FooterNewsletter";

const shopLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All" },
  { href: "/collections", label: "Collection" },
  { href: "/track-order", label: "Track Your Order" },
  { href: "/about", label: "About us" },
];

const policyLinks = [
  { href: "/faqs", label: "FAQ's" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/shipping-policy", label: "Shipping Policy" },
  { href: "/terms-and-service", label: "Terms And Service" },
];

const footerLinkClass =
  "block w-fit font-[family-name:var(--font-ui)] text-[15px] font-medium leading-relaxed tracking-[0.02em] text-[#111111]/80 underline-offset-[6px] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[#111111] hover:underline";

const sitePublicUrl = "https://viluxora.in";

export function Footer() {
  return (
    <footer
      className="relative z-10 mt-auto w-full shrink-0 bg-[#EECAD7] transition-[background-color,box-shadow] duration-300 ease-out"
      data-vx-site-footer="true"
    >
      <div className="bg-[#EECAD7]">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="max-w-md lg:col-span-4">
              <SiteBrandLogo variant="footer" className="max-w-full" />

              <p className="mt-6 max-w-sm font-[family-name:var(--font-ui)] text-[13px] font-medium uppercase leading-relaxed tracking-[0.16em] text-[#111111]/70">
                Refined. Elegant. Custom-made.
                <br />
                That&apos;s the Vi.Luxora experience.
              </p>

              <div className="mt-10 space-y-4 font-[family-name:var(--font-ui)] text-[14px] font-medium text-[#111111]/80">
                <a
                  href={WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-fit underline underline-offset-[6px] transition hover:text-[#111111]"
                >
                  +91 84 0104 7370
                </a>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-fit underline underline-offset-[6px] transition hover:text-[#111111]"
                >
                  {INSTAGRAM_HANDLE}
                </a>
              </div>

              <p className="mt-10">
                <a
                  href={sitePublicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-[family-name:var(--font-ui)] text-[12px] font-medium tracking-[0.04em] text-[#111111]/70 underline underline-offset-[6px] transition hover:text-[#111111]"
                >
                  https://viluxora.in
                </a>
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="mt-6 grid grid-cols-2 justify-items-start gap-x-14 gap-y-8 sm:gap-x-16 lg:mt-8">
                <nav className="flex flex-col items-start gap-6" aria-label="Footer navigation">
                  {shopLinks.map((l) => (
                    <Link key={l.href} href={l.href} className={footerLinkClass}>
                      {l.label}
                    </Link>
                  ))}
                </nav>

                <nav className="flex flex-col items-start gap-6" aria-label="Footer policies">
                  {policyLinks.map((l) => (
                    <Link key={l.href} href={l.href} className={footerLinkClass}>
                      {l.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </div>

            <div className="flex lg:col-span-3 lg:justify-end">
              <div className="w-full lg:max-w-sm lg:pt-8">
                <FooterNewsletter />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#EECAD7] py-6 text-center">
        <p className="font-[family-name:var(--font-ui)] text-[11px] tracking-[0.12em] text-[#111111]/60">
          © {new Date().getFullYear()} VI.LUXORA · CRAFTED WITH CARE
        </p>
      </div>
    </footer>
  );
}
