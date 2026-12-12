import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";
import { showAllRecipients } from "@/lib/flags";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/offrir-a-couple",
    ...(showAllRecipients()
      ? ["/offrir-a-enfants", "/offrir-a-maman", "/offrir-a-grands-parents"]
      : []),
    "/offrir",
    "/bon-cadeau",
    "/aide",
    "/mentions-legales",
    "/cgv",
    "/confidentialite",
    "/cookies",
    "/retractation",
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
