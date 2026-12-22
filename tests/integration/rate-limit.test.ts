import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { Attempt } from "@/lib/db/queries/login-attempts";
import { hashIp } from "@/lib/security/hmac";
import { startAttempt } from "@/lib/security/rate-limit";
import { Browser } from "./browser";
import { newEmail } from "./users";

const PARALLEL = 20;

// Browser gives a fresh IP address, and setup.ts removes its attempts afterwards.
const newIpHash = () => hashIp(new Browser().ip);

describe("attempt limits when many requests arrive at once", () => {
  it.each<[string, () => Attempt]>([
    ["logins per email", () => ({ kind: "login", email: newEmail(), ipHash: newIpHash() })],
    ["signups per IP address", () => ({ kind: "signup", ipHash: newIpHash() })],
    [
      "password checks per user",
      () => ({ kind: "reauth", userId: randomUUID(), ipHash: newIpHash() }),
    ],
  ])("lets exactly 5 of 20 %s through", async (_name, newAttempt) => {
    // A few rounds, because a race doesn't show up every time.
    for (let round = 0; round < 3; round++) {
      const attempt = newAttempt();
      const results = await Promise.allSettled(
        Array.from({ length: PARALLEL }, () => startAttempt(attempt)),
      );
      const refused = results.filter((result) => result.status === "rejected");

      expect(refused).toHaveLength(PARALLEL - 5);
      for (const { reason } of refused) expect(reason).toMatchObject({ code: "RATE_LIMITED" });
    }
  });
});
