"use client";

/**
 * Fixed bottom-right: back-to-top (only after scrolling down), WhatsApp + Instagram side-by-side.
 *
 * **Do not remove without product-owner approval** (paired with `components/home/Footer.tsx`).
 */
import { useCallback, useEffect, useState } from "react";
import { WHATSAPP_HREF, INSTAGRAM_URL, INSTAGRAM_HANDLE } from "@/lib/site";
import {
  brandSocialFabClass,
  InstagramBrandGlyph,
  WhatsAppBrandGlyph,
} from "@/components/social/BrandSocialIcons";

const SCROLL_BEFORE_SHOW_TOP = 240;

export function SocialDock() {
  const [showTop, setShowTop] = useState(false);

  const updateScroll = useCallback(() => {
    setShowTop(window.scrollY > SCROLL_BEFORE_SHOW_TOP);
  }, []);

  useEffect(() => {
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, [updateScroll]);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <div
      className="fixed bottom-5 right-4 z-[60] flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6 sm:gap-3"
      data-vx-social-dock="true"
    >
      {showTop ? (
        <button
          type="button"
          onClick={scrollTop}
          className={`${brandSocialFabClass} border border-white/90 bg-gradient-to-br from-white to-[#f3effc] text-[#6b5b8c]`}
          aria-label="Back to top"
          title="Back to top"
        >
          <span className="text-base font-light sm:text-lg" aria-hidden>
            ↑
          </span>
        </button>
      ) : null}

      <div className="flex flex-row items-center gap-2.5 sm:gap-3">
        <a
          href={WHATSAPP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className={`${brandSocialFabClass} bg-[#25D366] text-white`}
          aria-label="Chat on WhatsApp"
          title="WhatsApp"
        >
          <WhatsAppBrandGlyph className="scale-90 sm:scale-100" />
        </a>
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${brandSocialFabClass} bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white`}
          aria-label={`Instagram ${INSTAGRAM_HANDLE}`}
          title={INSTAGRAM_HANDLE}
        >
          <InstagramBrandGlyph className="scale-90 sm:scale-100" />
        </a>
      </div>
    </div>
  );
}
