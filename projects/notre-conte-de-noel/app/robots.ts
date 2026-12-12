import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/apercu", "/offre", "/merci", "/film", "/questions", "/creer"] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
