import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import { BRAND } from "@/lib/brand";
import { CookieBanner } from "@/components/cookie-banner";
import { MetaPixel } from "@/components/meta-pixel";
import { SiteChrome } from "@/components/site-chrome";
import { UtmCapture } from "@/components/utm-capture";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
});

const gabarito = Gabarito({
  subsets: ["latin"],
  variable: "--font-gabarito",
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
    images: [{ url: "/hero-poster.jpg", alt: `${BRAND.name} — extrait` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description,
    images: ["/hero-poster.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body className={`${figtree.variable} ${gabarito.variable} font-sans antialiased`}>
        <UtmCapture />
        <SiteChrome>{children}</SiteChrome>
        <CookieBanner />
        <MetaPixel />
      </body>
    </html>
  );
}
