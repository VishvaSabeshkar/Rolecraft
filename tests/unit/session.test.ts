import { SignJWT, UnsecuredJWT } from "jose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearSessionCookie,
  createSessionToken,
  SESSION_COOKIE,
  setSessionCookie,
  verifySessionToken,
} from "@/lib/auth/session";

// cookies() only works inside a real Next.js request, so the tests use a stand-in.
const cookieStore = vi.hoisted(() => ({ set: vi.fn(), delete: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: async () => cookieStore }));

const SESSION = { userId: "3f2b8c1e-5a7d-4e90-9b1c-6d2f8a4e7c10", tokenVersion: 3 };
const DAY_MS = 24 * 60 * 60 * 1000;
const realKey = Buffer.from(process.env.JWT_SECRET!, "base64");
const attackerKey = Buffer.alloc(32, "attacker");

// A token with everything right. Each test below changes one thing.
const goodToken = (alg = "HS256") =>
  new SignJWT({ ver: SESSION.tokenVersion })
    .setProtectedHeader({ alg })
    .setSubject(SESSION.userId)
    .setIssuedAt()
    .setExpirationTime("7d");

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("session tokens", () => {
  it("reads back the user and version from a token it created", async () => {
    expect(await verifySessionToken(await createSessionToken(SESSION))).toEqual(SESSION);
  });

  it("works for 7 days, then expires", async () => {
    vi.useFakeTimers();
    const token = await createSessionToken(SESSION);

    vi.advanceTimersByTime(7 * DAY_MS - 60_000);
    expect(await verifySessionToken(token)).toEqual(SESSION);

    vi.advanceTimersByTime(2 * 60_000);
    expect(await verifySessionToken(token)).toBeNull();
  });

  it("rejects a token signed with another secret", async () => {
    expect(await verifySessionToken(await goodToken().sign(attackerKey))).toBeNull();
    // The same token with the real secret passes, so the secret is what made the difference.
    expect(await verifySessionToken(await goodToken().sign(realKey))).toEqual(SESSION);
  });

  it("rejects a token whose user id was changed", async () => {
    const [header, , signature] = (await createSessionToken(SESSION)).split(".");
    const otherUser = await createSessionToken({ ...SESSION, userId: "someone-else" });
    const payload = otherUser.split(".")[1];
    expect(await verifySessionToken(`${header}.${payload}.${signature}`)).toBeNull();
  });

  it('rejects a token without a signature (alg "none")', async () => {
    const token = new UnsecuredJWT({ ver: SESSION.tokenVersion })
      .setSubject(SESSION.userId)
      .setIssuedAt()
      .setExpirationTime("7d")
      .encode();
    expect(await verifySessionToken(token)).toBeNull();
  });

  it("rejects any algorithm other than HS256, even with the real secret", async () => {
    const token = await goodToken("HS384").sign(realKey);
    expect(await verifySessionToken(token)).toBeNull();
  });

  it("rejects a token without an expiry or a version", async () => {
    const noExpiry = new SignJWT({ ver: 3 })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(SESSION.userId)
      .setIssuedAt();
    const noVersion = new SignJWT()
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(SESSION.userId)
      .setIssuedAt()
      .setExpirationTime("7d");
    expect(await verifySessionToken(await noExpiry.sign(realKey))).toBeNull();
    expect(await verifySessionToken(await noVersion.sign(realKey))).toBeNull();
  });

  it.each([undefined, "", "not-a-token", "a.b.c"])("treats %j as logged out", async (token) => {
    expect(await verifySessionToken(token)).toBeNull();
  });
});

describe("session cookie", () => {
  it("can't be read by JavaScript or sent along by other websites", async () => {
    await setSessionCookie(SESSION);

    const [name, token, options] = cookieStore.set.mock.lastCall!;
    expect(name).toBe(SESSION_COOKIE);
    expect(await verifySessionToken(token)).toEqual(SESSION);
    expect(options).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
  });

  it("is HTTPS-only in production, but still works on http://localhost", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await setSessionCookie(SESSION);
    expect(cookieStore.set.mock.lastCall![2]).toMatchObject({ secure: true });

    vi.stubEnv("NODE_ENV", "development");
    await setSessionCookie(SESSION);
    expect(cookieStore.set.mock.lastCall![2]).toMatchObject({ secure: false });
  });

  it("is removed on log out", async () => {
    await clearSessionCookie();
    expect(cookieStore.delete).toHaveBeenCalledExactlyOnceWith(SESSION_COOKIE);
  });
});
