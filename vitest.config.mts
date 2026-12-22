import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { fakeEnv, testDatabaseUrl } from "./tests/test-env.mts";

export default defineConfig({
  resolve: {
    // Reads the "@/..." shortcut from tsconfig.json.
    tsconfigPaths: true,
    alias: {
      // "server-only" throws outside a Next.js server build. Tests run in plain Node.js,
      // so they get the package's own empty file instead. The real app is not affected.
      "server-only": fileURLToPath(new URL("./node_modules/server-only/empty.js", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    // lib/env.ts checks these when a test imports it.
    env: { ...fakeEnv, APP_URL: "http://localhost:3000" },
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["tests/unit/**/*.test.ts"],
          // This address leads nowhere: a unit test that tries to reach a database must fail.
          env: { DATABASE_URL: "postgresql://test:test@localhost:1/test?sslmode=require" },
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.ts"],
          setupFiles: ["tests/integration/setup.ts"],
          env: { DATABASE_URL: testDatabaseUrl },
          // Real network requests, and Neon may need a moment to wake up.
          testTimeout: 30_000,
          hookTimeout: 30_000,
        },
      },
    ],
  },
});
