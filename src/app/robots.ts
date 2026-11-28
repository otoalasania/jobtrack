import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // The app itself is behind a login, so only the public pages are worth crawling.
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/applications", "/settings", "/api/"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
