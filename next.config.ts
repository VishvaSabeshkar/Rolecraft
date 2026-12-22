import type { NextConfig } from "next";
import { parseEnv } from "./lib/env-schema";

// Fail the dev server and the build early if an environment variable is missing or wrong.
parseEnv(process.env);

const isDev = process.env.NODE_ENV === "development";

// Content-Security-Policy: the list of places the browser may load things from.
// It is static (no per-request nonce) so "/" can stay a static page. The cost is
// 'unsafe-inline', which Next.js needs for its own small inline scripts and our style props.
const contentSecurityPolicy = [
  "default-src 'self'",
  // React uses eval() for better error messages in development only.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // data: is for the SVG textures and masks in globals.css.
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Two years of HTTPS only. Browsers ignore this header on http://localhost.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Don't tell visitors which framework we use.
  poweredByHeader: false,
  async headers() {
    return [
      // Every page, API route and file.
      { source: "/:path*", headers: securityHeaders },
      // Shared reports must never show up in search results. A header, not robots.txt:
      // a page blocked in robots.txt is never crawled, so its noindex would never be seen.
      { source: "/r/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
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
