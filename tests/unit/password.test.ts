import { compare } from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

// The real bcrypt still runs. "spy" only lets a test see how it was called.
vi.mock("bcryptjs", { spy: true });

const PASSWORD = "correct horse battery";
const COST_12 = /^\$2b\$12\$/;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("hashPassword", () => {
  it("uses bcrypt with cost 12 and never keeps the password itself", async () => {
    const hash = await hashPassword(PASSWORD);
    expect(hash).toMatch(COST_12);
    expect(hash).not.toContain(PASSWORD);
  });

  it("gives a different hash each time, even for the same password", async () => {
    expect(await hashPassword(PASSWORD)).not.toBe(await hashPassword(PASSWORD));
  });

  it("refuses a password over 72 bytes instead of cutting it", async () => {
    await expect(hashPassword("a".repeat(73))).rejects.toThrow("72 bytes");
    // 25 Sinhala letters are only 25 characters, but 75 bytes.
    await expect(hashPassword("ක".repeat(25))).rejects.toThrow("72 bytes");
  });
});

describe("verifyPassword", () => {
  it("accepts the right password and rejects a wrong one", async () => {
    const hash = await hashPassword(PASSWORD);
    expect(await verifyPassword(PASSWORD, hash)).toBe(true);
    expect(await verifyPassword("wrong horse battery", hash)).toBe(false);
  });

  it("accepts a password of exactly 72 bytes, but not the same one with more added", async () => {
    const longest = "a".repeat(72);
    const hash = await hashPassword(longest);
    expect(await verifyPassword(longest, hash)).toBe(true);
    expect(await verifyPassword(`${longest}b`, hash)).toBe(false);
  });

  it("does the same slow check when the email has no account", async () => {
    expect(await verifyPassword(PASSWORD, null)).toBe(false);
    expect(compare).toHaveBeenCalledExactlyOnceWith(PASSWORD, expect.stringMatching(COST_12));
  });
});
