import type { Metadata, Viewport } from "next";
import { Inter, Outfit, Roboto } from "next/font/google";
import { Providers } from "@/components/providers";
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
  logo: new URL("/vi-luxora-search-brand.png", siteUrl).href,
  slogan: "Let your nails do the sparkling",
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
        url: "/vi-luxora-search-brand.png",
        alt: "Vi.Luxora — Let your nails do the sparkling",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vi.Luxora – Premium Nail Art",
    description:
      "Luxury press-on nails, reusable and lightweight. Vi.Luxora brings salon-level sparkle to your door across India.",
    images: ["/vi-luxora-search-brand.png"],
  },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    apple: [{ url: "/apple-icon.png", type: "image/png" }],
    shortcut: "/icon.png",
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
      className={`h-full scroll-smooth antialiased ${inter.variable} ${outfit.variable} ${roboto.variable}`}
    >
      <body className="min-h-full bg-white text-[#111111] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
