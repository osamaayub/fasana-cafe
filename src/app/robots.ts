import type { MetadataRoute } from "next";
import { siteUrl } from "@lib/site";

// Staff, customer account and API routes stay out of search. Sign-in pages stay crawlable so
// search engines can read their noindex tag.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api/"] },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
