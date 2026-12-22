import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { inArray, like, or } from "drizzle-orm";
import { afterAll, vi } from "vitest";
import { TEST_EMAIL_DOMAIN, usedIps } from "./browser";

// Runs before every integration test file.

const testUrl = process.env.DATABASE_URL;
if (!testUrl) {
  throw new Error("No test database. Put DATABASE_URL (Neon test branch) in .env.test.local");
}

// Stops a copy-paste mistake from running the tests on the development branch.
const hostOf = (url: string) => new URL(url).hostname.replace("-pooler", "");
if (existsSync(".env.local")) {
  const devUrl = parseEnv(readFileSync(".env.local", "utf8")).DATABASE_URL;
  if (devUrl && hostOf(devUrl) === hostOf(testUrl)) {
    throw new Error(".env.test.local uses the same database as .env.local. Use the test branch.");
  }
}

vi.mock("next/headers", async () => ({ cookies: (await import("./browser")).cookies }));

// Refused requests log a warning. That's expected here, so keep the test output readable.
// Unexpected errors use console.error and stay visible.
vi.spyOn(console, "warn").mockImplementation(() => {});

// Removes only what this test file created. Deleting a user also deletes their analyses,
// share links and usage (ON DELETE CASCADE).
afterAll(async () => {
  const { db } = await import("@/lib/db/client");
  const { loginAttempts, users } = await import("@/lib/db/schema");
  const { hashIp } = await import("@/lib/security/hmac");
  const ourEmails = `%@${TEST_EMAIL_DOMAIN}`;

  await db.delete(users).where(like(users.email, ourEmails));
  await db
    .delete(loginAttempts)
    .where(
      or(
        like(loginAttempts.email, ourEmails),
        inArray(loginAttempts.ipHash, [...usedIps].map(hashIp)),
      ),
    );
});
