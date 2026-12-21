import type { NextConfig } from "next";
import { parseEnv } from "./lib/env-schema";

// Fail the dev server and the build early if an environment variable is missing or wrong.
parseEnv(process.env);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Shared reports must never show up in search results. A header, not robots.txt:
  // a page blocked in robots.txt is never crawled, so its noindex would never be seen.
  async headers() {
    return [{ source: "/r/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
