import type { Metadata } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";
import { BRAND } from "@/lib/brand";
import { CookieBanner } from "@/components/cookie-banner";
import { MetaPixel } from "@/components/meta-pixel";
import { SiteChrome } from "@/components/site-chrome";
import { UtmCapture } from "@/components/utm-capture";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.instatech.fr";
const description =
  "Vous envoyez vos photos, nous créons votre film d'animation de Noël en 3D. Commandez avant le 21 décembre 23 h 59, nous livrons avant midi le 24.";

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s · ${BRAND.name}`,
  },
  description,
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description,
    url: siteUrl,
    siteName: BRAND.name,
    locale: "fr_FR",
    type: "website",
    images: [{ url: "/stills/hero-living-room.jpg", alt: `${BRAND.name} — extrait` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description,
    images: ["/stills/hero-living-room.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body className={`${fraunces.variable} ${nunitoSans.variable} font-sans antialiased`}>
        <UtmCapture />
        <SiteChrome>{children}</SiteChrome>
        <CookieBanner />
        <MetaPixel />
      </body>
    </html>
  );
}
