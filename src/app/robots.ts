import type { MetadataRoute } from "next";
import { URL_SITE } from "@/content/section";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = URL_SITE;

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
