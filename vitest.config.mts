import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { defineConfig } from "vitest/config";

// Fake secrets for tests: 32 bytes of a repeated word. Never used outside the tests.
const fakeSecret = (word: string) => Buffer.alloc(32, word).toString("base64");

// The Neon "test" branch. On your computer the address is in .env.test.local (never committed);
// GitHub Actions passes it in as an environment variable. .env.local is never read here.
const TEST_ENV_FILE = ".env.test.local";
const testDatabaseUrl = existsSync(TEST_ENV_FILE)
  ? parseEnv(readFileSync(TEST_ENV_FILE, "utf8")).DATABASE_URL
  : process.env.DATABASE_URL;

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
    env: {
      JWT_SECRET: fakeSecret("jwt-test"),
      HMAC_SECRET: fakeSecret("hmac-test"),
      GEMINI_API_KEY: "not-a-real-key",
      GEMINI_MODEL: "not-a-real-model",
      APP_URL: "http://localhost:3000",
      AI_PROVIDER: "mock",
    },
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
          // The cap is high because every run today shares one counter on the test branch.
          env: { DATABASE_URL: testDatabaseUrl ?? "", GLOBAL_DAILY_CAP: "100000" },
          // Real network requests, and Neon may need a moment to wake up.
          testTimeout: 30_000,
          hookTimeout: 30_000,
        },
      },
    ],
  },
});
