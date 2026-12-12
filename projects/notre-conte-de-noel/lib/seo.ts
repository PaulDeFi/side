import type { Metadata } from "next";
import { BRAND } from "./brand.ts";

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || "https://www.instatech.fr";
export const DEFAULT_OG = "/funnel/home/hero.webp";
export const DEFAULT_DESCRIPTION =
  "Vous envoyez vos photos, nous créons votre film d'animation de Noël en 3D. Vous recevez votre film sous 24 h. Une retouche incluse.";

export function pageMeta(opts: {
  title: string;
  description?: string;
  path: string;
  ogImage?: string;
  index?: boolean;
}): Metadata {
  const url = `${siteUrl()}${opts.path === "/" ? "" : opts.path}`;
  const description = opts.description || DEFAULT_DESCRIPTION;
  const image = opts.ogImage || DEFAULT_OG;
  const title = opts.title;
  return {
    title: opts.path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: opts.path },
    robots: opts.index === false ? { index: false, follow: false } : undefined,
    openGraph: {
      title: `${title} · ${BRAND.name}`,
      description,
      url,
      siteName: BRAND.name,
      locale: "fr_FR",
      type: "website",
      images: [{ url: image, alt: `${BRAND.name} — ${title}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${BRAND.name}`,
      description,
      images: [image],
    },
  };
}
