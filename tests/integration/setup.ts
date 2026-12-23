import { inArray, like, or } from "drizzle-orm";
import { afterAll, vi } from "vitest";
import { assertTestDatabase } from "../test-env.mts";
import { TEST_EMAIL_DOMAIN, usedIps } from "./browser";

// Runs before every integration test file.

assertTestDatabase();

vi.mock("next/headers", async () => ({ cookies: (await import("./browser")).cookies }));
// Test accounts use a made-up domain, so no real DNS here. example.com plays the domain that
// can't receive email. The real check has its own unit test.
vi.mock("@/lib/security/email-domain", () => ({
  canReceiveEmail: async (email: string) => !email.endsWith("@example.com"),
}));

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
