import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createShareToken, hashIp, readShareToken } from "@/lib/security/hmac";

const SHARE_ID = "3f2b8c1e-5a7d-4e90-9b1c-6d2f8a4e7c10";
const OTHER_ID = "a81d4fae-7dec-41d0-a765-00a0c91e6bf6";

const signatureOf = (token: string) => token.slice(token.indexOf(".") + 1);

describe("share tokens", () => {
  it("reads back the id from a token it created", () => {
    expect(readShareToken(createShareToken(SHARE_ID))).toBe(SHARE_ID);
  });

  it("gives the same link every time for the same id", () => {
    expect(createShareToken(SHARE_ID)).toBe(createShareToken(SHARE_ID));
  });

  it("rejects a tampered signature", () => {
    const token = createShareToken(SHARE_ID);
    const signature = signatureOf(token);
    const changed = (signature.startsWith("A") ? "B" : "A") + signature.slice(1);
    expect(readShareToken(`${SHARE_ID}.${changed}`)).toBeNull();
  });

  it("rejects a real signature moved to another id", () => {
    const signature = signatureOf(createShareToken(SHARE_ID));
    expect(readShareToken(`${OTHER_ID}.${signature}`)).toBeNull();
  });

  it("rejects a signature made with a different secret", () => {
    const signature = createHmac("sha256", "attacker-secret")
      .update(`share:v1:${SHARE_ID}`)
      .digest("base64url");
    expect(readShareToken(`${SHARE_ID}.${signature}`)).toBeNull();
  });

  it.each([
    ["empty text", ""],
    ["an id without a signature", SHARE_ID],
    ["an empty signature", `${SHARE_ID}.`],
    ["a short signature", `${SHARE_ID}.abc`],
    ["an extra part", `${createShareToken(SHARE_ID)}.extra`],
  ])("rejects %s", (_name, token) => {
    expect(readShareToken(token)).toBeNull();
  });
});

describe("hashIp", () => {
  it("gives the same hash for the same address, and never the address itself", () => {
    const hash = hashIp("203.0.113.7");
    expect(hash).toBe(hashIp("203.0.113.7"));
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain("203.0.113.7");
  });

  it("gives different hashes for different addresses", () => {
    expect(hashIp("203.0.113.7")).not.toBe(hashIp("203.0.113.8"));
  });
});
