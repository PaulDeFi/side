import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/apercu", "/offre", "/merci", "/film", "/questions", "/creer"] },
    ],
    sitemap: "https://www.instatech.fr/sitemap.xml",
  };
}
