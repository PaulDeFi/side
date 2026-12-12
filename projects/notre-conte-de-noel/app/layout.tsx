import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import { BRAND } from "@/lib/brand";
import { CookieBanner } from "@/components/cookie-banner";
import { MetaPixel } from "@/components/meta-pixel";
import { SiteChrome } from "@/components/site-chrome";
import { UtmCapture } from "@/components/utm-capture";
import { COMPANY } from "@/lib/legal";
import { DEFAULT_DESCRIPTION, DEFAULT_OG } from "@/lib/seo";
import { VOUCHER } from "@/lib/pricing";
import "./globals.css";

const onest = Onest({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-onest",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.instatech.fr";

export const viewport: Viewport = {
  themeColor: "#1b4d36",
};

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s · ${BRAND.name}`,
  },
  description: DEFAULT_DESCRIPTION,
  metadataBase: new URL(siteUrl),
  icons: {
    icon: "/icon",
    apple: "/apple-icon",
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: DEFAULT_DESCRIPTION,
    url: siteUrl,
    siteName: BRAND.name,
    locale: "fr_FR",
    type: "website",
    images: [{ url: DEFAULT_OG, alt: `${BRAND.name} — extrait` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: BRAND.name,
      url: siteUrl,
      email: BRAND.email,
      legalName: COMPANY.legalName,
    },
    {
      "@type": "Product",
      name: BRAND.name,
      description: DEFAULT_DESCRIPTION,
      image: `${siteUrl}${DEFAULT_OG}`,
      brand: { "@type": "Brand", name: BRAND.name },
      offers: {
        "@type": "Offer",
        priceCurrency: "EUR",
        price: (VOUCHER.priceCents / 100).toFixed(2),
        availability: "https://schema.org/InStock",
        url: siteUrl,
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body className={`${onest.variable} font-sans antialiased`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <UtmCapture />
        <SiteChrome>{children}</SiteChrome>
        <CookieBanner />
        <MetaPixel />
      </body>
    </html>
  );
}
