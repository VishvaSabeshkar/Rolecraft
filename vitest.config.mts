import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Fake secrets for tests: 32 bytes of a repeated word. Never used outside the tests.
const fakeSecret = (word: string) => Buffer.alloc(32, word).toString("base64");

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
    include: ["tests/unit/**/*.test.ts"],
    // lib/env.ts checks these when a test imports it. The database address leads nowhere:
    // a unit test that tries to reach a database must fail.
    env: {
      DATABASE_URL: "postgresql://test:test@localhost:1/test?sslmode=require",
      JWT_SECRET: fakeSecret("jwt-test"),
      HMAC_SECRET: fakeSecret("hmac-test"),
      GEMINI_API_KEY: "not-a-real-key",
      GEMINI_MODEL: "not-a-real-model",
      APP_URL: "http://localhost:3000",
      AI_PROVIDER: "mock",
    },
  },
});
