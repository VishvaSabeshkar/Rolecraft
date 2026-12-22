import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

// The settings every test uses: the Neon "test" branch and fake secrets.

const readDatabaseUrl = (file: string) =>
  existsSync(file) ? parseEnv(readFileSync(file, "utf8")).DATABASE_URL : undefined;

// On your computer the address is in .env.test.local (never committed). GitHub Actions passes
// it in as an environment variable.
export const testDatabaseUrl = readDatabaseUrl(".env.test.local") ?? process.env.DATABASE_URL ?? "";

// 32 bytes of a repeated word. Never used outside the tests.
const fakeSecret = (word: string) => Buffer.alloc(32, word).toString("base64");

export const fakeEnv = {
  JWT_SECRET: fakeSecret("jwt-test"),
  HMAC_SECRET: fakeSecret("hmac-test"),
  GEMINI_API_KEY: "not-a-real-key",
  GEMINI_MODEL: "not-a-real-model",
  // The cap is high because all tests of a day share one counter on the test branch.
  GLOBAL_DAILY_CAP: "100000",
  AI_PROVIDER: "mock",
};

// Stops a copy-paste mistake from running the tests on the development branch.
export function assertTestDatabase(): void {
  if (!testDatabaseUrl) {
    throw new Error("No test database. Put DATABASE_URL (Neon test branch) in .env.test.local");
  }
  const hostOf = (url: string) => new URL(url).hostname.replace("-pooler", "");
  const devUrl = readDatabaseUrl(".env.local");
  if (devUrl && hostOf(devUrl) === hostOf(testDatabaseUrl)) {
    throw new Error("The tests would use the same database as .env.local. Use the test branch.");
  }
}
