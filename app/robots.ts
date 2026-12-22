import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

// Becomes /robots.txt. Tells search engines to skip the private pages and the API.
// /r/ is NOT listed: its noindex header only works if crawlers can open the page.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/history", "/how-it-works", "/account", "/api/"],
    },
    sitemap: `${env.APP_URL}/sitemap.xml`,
  };
}
