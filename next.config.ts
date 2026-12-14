import type { NextConfig } from "next";
import { parseEnv } from "./lib/env-schema";

// Fail the dev server and the build early if an environment variable is missing or wrong.
parseEnv(process.env);

const nextConfig: NextConfig = {
  poweredByHeader: false,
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
