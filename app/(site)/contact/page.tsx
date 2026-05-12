import { vxPageShell } from "@/lib/storefront-classes";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  WHATSAPP_DISPLAY,
  WHATSAPP_HREF,
} from "@/lib/site";
import { ContactFormClient } from "@/components/contact/ContactFormClient";
import {
  brandSocialFabClass,
  InstagramBrandGlyph,
  WhatsAppBrandGlyph,
} from "@/components/social/BrandSocialIcons";

export const metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <div className={`${vxPageShell} py-16`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <div className="rounded-3xl bg-transparent p-0 sm:p-0">
              <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold text-[#3f3558]">
                We’d love to hear from you!
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#3f3558]/75">
                Whether you have a question about your order, need help choosing the perfect set, or just want
                to say hello — our team is here for you.
              </p>
              <ContactFormClient />
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-black/5 bg-white/35 p-7 shadow-sm backdrop-blur-[2px] sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6aa0]">Information</p>
              <div className="mt-4 space-y-3 text-sm text-[#3f3558]/85">
                <p>
                  <span className="font-semibold text-[#3f3558]">WhatsApp</span>
                  <br />
                  <a className="underline underline-offset-4" href={WHATSAPP_HREF} target="_blank" rel="noreferrer">
                    +91 {WHATSAPP_DISPLAY}
                  </a>
                </p>
                <p>
                  <span className="font-semibold text-[#3f3558]">Email</span>
                  <br />
                  <a className="underline underline-offset-4" href="mailto:viluxora@gmail.com">
                    viluxora@gmail.com
                  </a>
                </p>
              </div>

              <div className="mt-10">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6aa0]">Social Media</p>
                <div className="mt-3 flex flex-row items-center gap-3 sm:gap-4">
                  <a
                    href={WHATSAPP_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat on WhatsApp"
                    title="WhatsApp"
                    className={`${brandSocialFabClass} bg-[#25D366] text-white transition hover:brightness-[1.05]`}
                  >
                    <WhatsAppBrandGlyph className="scale-95 sm:scale-100" />
                  </a>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Instagram ${INSTAGRAM_HANDLE}`}
                    title={INSTAGRAM_HANDLE}
                    className={`${brandSocialFabClass} bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white transition hover:brightness-[1.05]`}
                  >
                    <InstagramBrandGlyph className="scale-95 sm:scale-100" />
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

