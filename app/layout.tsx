import type { Metadata, Viewport } from "next";
import { Inter, Outfit, Roboto } from "next/font/google";
import { Providers } from "@/components/providers";
import {
  SITE_APPLE_TOUCH,
  SITE_FAVICON_48,
  SITE_FAVICON_192,
  SITE_FAVICON_512,
  SITE_FAVICON_ICO,
  SITE_FAVICON_ICON,
  SITE_ORGANIZATION_LOGO,
} from "@/lib/brand-seo";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-roboto",
  display: "swap",
});

const siteUrl = process.env.NEXTAUTH_URL || "https://viluxora.in";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Vi.Luxora",
  url: siteUrl,
  logo: new URL(SITE_ORGANIZATION_LOGO, siteUrl).href,
  slogan: "Let your nails do the sparkling",
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Vi.Luxora",
  url: siteUrl,
  publisher: {
    "@type": "Organization",
    name: "Vi.Luxora",
    logo: new URL(SITE_ORGANIZATION_LOGO, siteUrl).href,
  },
};

/** Phones, tablets, and desktops — proper scaling on iOS/Android and no desktop “mobile zoom” trap */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FF3E6C",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [
      { url: SITE_FAVICON_ICO, sizes: "48x48" },
      { url: SITE_FAVICON_48, sizes: "48x48", type: "image/png" },
      { url: SITE_FAVICON_192, sizes: "192x192", type: "image/png" },
      { url: SITE_FAVICON_512, sizes: "512x512", type: "image/png" },
      { url: SITE_FAVICON_ICON, sizes: "512x512", type: "image/png" },
    ],
    shortcut: SITE_FAVICON_ICO,
    apple: [{ url: SITE_APPLE_TOUCH, sizes: "180x180", type: "image/png" }],
  },
  title: {
    default: "Vi.Luxora – Premium Nail Art",
    template: "%s | Vi.Luxora",
  },
  description:
    "Luxury press-on nails, reusable and lightweight. Vi.Luxora brings salon-level sparkle to your door across India.",
  openGraph: {
    title: "Vi.Luxora – Premium Nail Art",
    description:
      "Luxury press-on nails with a glassmorphism-inspired shopping experience. Shop Vi.Luxora.",
    url: siteUrl,
    siteName: "Vi.Luxora",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: SITE_ORGANIZATION_LOGO,
        alt: "Vi.Luxora — Let your nails do the sparkling",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vi.Luxora – Premium Nail Art",
    description:
      "Luxury press-on nails, reusable and lightweight. Vi.Luxora brings salon-level sparkle to your door across India.",
    images: [SITE_ORGANIZATION_LOGO],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${inter.variable} ${outfit.variable} ${roboto.variable}`}
    >
      <body className="min-h-full bg-white text-[#111111] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationJsonLd, websiteJsonLd]),
          }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
