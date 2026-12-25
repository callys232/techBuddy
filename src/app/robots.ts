import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/_next/", "/dashboard", "/store", "/templates/success", "/quote/confirm"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
