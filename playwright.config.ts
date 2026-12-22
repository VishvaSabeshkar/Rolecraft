import { randomUUID } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";
import { assertTestDatabase, fakeEnv, testDatabaseUrl } from "./tests/test-env.mts";

assertTestDatabase();

// Not 3000, so the tests can run while "npm run dev" is open.
const PORT = 3100;
const APP_URL = `http://localhost:${PORT}`;

// One name for this whole run. Test accounts use it, so cleanup.ts can find them afterwards.
process.env.E2E_RUN_ID ??= randomUUID();

export default defineConfig({
  testDir: "tests/e2e",
  globalTeardown: "./tests/e2e/cleanup.ts",
  forbidOnly: !!process.env.CI, // A forgotten test.only must not skip the other tests in CI.
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 }, // Neon may need a moment to wake up.
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: APP_URL,
    // Saved only for failed tests: a recording of every click, to open with
    // "npx playwright show-trace".
    trace: "retain-on-failure",
    // Lets a computer without a graphics card (like GitHub's) draw the landing page's 3D with
    // the processor. Slow, but fine for tests.
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  // The real production build with the fake AI and the test database.
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: APP_URL,
    timeout: 240_000,
    env: { ...fakeEnv, DATABASE_URL: testDatabaseUrl, APP_URL },
  },
});
