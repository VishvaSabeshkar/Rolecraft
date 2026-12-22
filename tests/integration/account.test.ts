import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { POST as changePassword } from "@/app/api/account/password/route";
import { DELETE as deleteAccount, PATCH as updateProfile } from "@/app/api/account/route";
import { DELETE as logOutOthers } from "@/app/api/account/sessions/route";
import { POST as login } from "@/app/api/auth/login/route";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { analyses, shareLinks, usageDaily, users } from "@/lib/db/schema";
import { getDataExport } from "@/lib/services/account";
import { createShareLink } from "@/lib/services/share";
import { Browser } from "./browser";
import { createAnalysis, PASSWORD, signUpUser } from "./users";

const NEW_PASSWORD = "a brand new password";

const findUser = async (id: string) =>
  (await db.select().from(users).where(eq(users.id, id)))[0] ?? null;

// The same account on another device.
async function secondDevice(email: string) {
  const browser = new Browser();
  const response = await browser.send(login, { body: { email, password: PASSWORD } });
  expect(response.status).toBe(200);
  return browser;
}

// An empty profile change: 400 means "logged in, but nothing to change". 401 means logged out.
const isLoggedIn = async (browser: Browser) =>
  (await browser.send(updateProfile, { method: "PATCH", body: {} })).status === 400;

describe("profile", () => {
  it("changes the name and avatar, and nothing else", async () => {
    const { id, email, browser } = await signUpUser();
    const before = await findUser(id);
    const body = { name: " Nimal ", avatar: "🚀", email: "new@evil.example", tokenVersion: 99 };
    expect((await browser.send(updateProfile, { method: "PATCH", body })).status).toBe(204);

    const after = await findUser(id);
    expect(after).toMatchObject({ name: "Nimal", avatar: "🚀", email });
    expect(after!.tokenVersion).toBe(before!.tokenVersion);
  });
});

describe("change password", () => {
  const body = { currentPassword: PASSWORD, newPassword: NEW_PASSWORD };

  it("logs out every other device and keeps this one logged in", async () => {
    const { email, browser } = await signUpUser();
    const phone = await secondDevice(email);
    expect((await browser.send(changePassword, { body })).status).toBe(204);

    expect(await isLoggedIn(browser)).toBe(true);
    expect(await isLoggedIn(phone)).toBe(false);

    const logInWith = async (password: string) =>
      (await new Browser().send(login, { body: { email, password } })).status;
    expect(await logInWith(PASSWORD)).toBe(401);
    expect(await logInWith(NEW_PASSWORD)).toBe(200);
  });

  it("needs the current password", async () => {
    const { id, browser } = await signUpUser();
    const before = await findUser(id);
    const wrong = { ...body, currentPassword: "not my password" };
    const response = await browser.send(changePassword, { body: wrong });

    expect(response.status).toBe(400);
    const { error } = await response.json();
    expect(Object.keys(error.fields)).toEqual(["currentPassword"]);
    expect((await findUser(id))!.passwordHash).toBe(before!.passwordHash);
  });
});

describe("log out other devices", () => {
  it("logs out the phone, but not this browser", async () => {
    const { email, browser } = await signUpUser();
    const phone = await secondDevice(email);
    expect((await browser.send(logOutOthers, { method: "DELETE" })).status).toBe(204);
    expect(await isLoggedIn(browser)).toBe(true);
    expect(await isLoggedIn(phone)).toBe(false);
  });
});

describe("download my data", () => {
  it("contains everything about the user, but no secrets or internal ids", async () => {
    const { id, email, browser } = await signUpUser();
    const url = await createShareLink(id, await createAnalysis(browser));
    const data = await getDataExport({ id, name: "Test User", email, avatar: null });

    expect(data.profile.email).toBe(email);
    expect(data.analyses).toHaveLength(1);
    expect(data.sharedLinks[0]!.url).toBe(url);
    const text = JSON.stringify(data);
    for (const secret of ["passwordHash", "$2b$", "tokenVersion", "userId", id]) {
      expect(text).not.toContain(secret);
    }
  });
});

describe("delete account", () => {
  it("needs the right password", async () => {
    const { id, browser } = await signUpUser();
    const body = { password: "not my password" };
    expect((await browser.send(deleteAccount, { method: "DELETE", body })).status).toBe(400);
    expect(await findUser(id)).not.toBeNull();
  });

  it("removes the user and everything they saved, and nobody else's data", async () => {
    const [user, other] = await Promise.all([signUpUser(), signUpUser()]);
    await createShareLink(user.id, await createAnalysis(user.browser));
    await createShareLink(other.id, await createAnalysis(other.browser));

    const body = { password: PASSWORD };
    const response = await user.browser.send(deleteAccount, { method: "DELETE", body });
    expect(response.status).toBe(204);
    expect(user.browser.cookies.has(SESSION_COOKIE)).toBe(false);

    const rowsOf = async (userId: string) => [
      await db.$count(users, eq(users.id, userId)),
      await db.$count(analyses, eq(analyses.userId, userId)),
      await db.$count(shareLinks, eq(shareLinks.userId, userId)),
      await db.$count(usageDaily, eq(usageDaily.userId, userId)),
    ];
    expect(await rowsOf(user.id)).toEqual([0, 0, 0, 0]);
    expect(await rowsOf(other.id)).toEqual([1, 1, 1, 1]);
  });
});

describe("password guessing on an open computer", () => {
  it("is blocked after 5 wrong tries, shared by change password and delete account", async () => {
    const { id, browser } = await signUpUser();
    const wrong = "not my password";
    for (let i = 0; i < 3; i++) {
      const body = { currentPassword: wrong, newPassword: NEW_PASSWORD };
      expect((await browser.send(changePassword, { body })).status).toBe(400);
    }
    const tryDelete = async (password: string) =>
      (await browser.send(deleteAccount, { method: "DELETE", body: { password } })).status;
    for (let i = 0; i < 2; i++) expect(await tryDelete(wrong)).toBe(400);

    // Now even the right password has to wait.
    expect(await tryDelete(PASSWORD)).toBe(429);
    expect(await findUser(id)).not.toBeNull();
  });
});

describe("requests without permission", () => {
  it.each([
    ["update profile", updateProfile, "PATCH"],
    ["delete account", deleteAccount, "DELETE"],
    ["change password", changePassword, "POST"],
    ["log out other devices", logOutOthers, "DELETE"],
  ])("%s needs a login and our own website", async (_name, route, method) => {
    expect((await new Browser().send(route, { method, body: {} })).status).toBe(401);
    const { browser } = await signUpUser();
    const evil = { method, body: {}, origin: "https://evil.example" };
    expect((await browser.send(route, evil)).status).toBe(403);
  });
});
