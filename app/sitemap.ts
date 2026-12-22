import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

// Becomes /sitemap.xml. Only the landing page should appear in search results (PRD §6).
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: env.APP_URL }];
}
