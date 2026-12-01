import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { listCompanyRecords } from "@/lib/audit-records";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  title: "Qui est cité",
  description:
    "Audits de présence dans les réponses de ChatGPT, Gemini et Perplexity, pour un commerce local.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${outfit.variable} ${fraunces.variable} font-sans antialiased`}>
        <SiteHeader
          audits={listCompanyRecords().map((record) => ({
            slug: record.slug,
            name: record.name,
            city: record.city,
          }))}
        />
        {children}
      </body>
    </html>
  );
}
