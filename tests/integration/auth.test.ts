import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { DELETE as logOutOthers } from "@/app/api/account/sessions/route";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { POST as signup } from "@/app/api/auth/signup/route";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { Browser } from "./browser";
import { newEmail, PASSWORD, signUpUser } from "./users";

const statusesOf = (responses: Response[]) => responses.map((response) => response.status).sort();

describe("sign up", () => {
  it("creates the account, logs in and returns only public details", async () => {
    const browser = new Browser();
    const email = newEmail();
    const response = await browser.send(signup, {
      body: { name: "Nimal", email, password: PASSWORD },
    });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      user: { id: expect.any(String), name: "Nimal", email, avatar: null },
    });
    expect(browser.cookies.has(SESSION_COOKIE)).toBe(true);
  });

  it("stores a hash, never the password", async () => {
    const { id } = await signUpUser();
    const [row] = await db.select().from(users).where(eq(users.id, id));
    expect(row!.passwordHash).toMatch(/^\$2b\$12\$/);
    expect(JSON.stringify(row)).not.toContain(PASSWORD);
  });

  it("refuses an email that is already used, also in capital letters", async () => {
    const { email } = await signUpUser();
    const browser = new Browser();
    const response = await browser.send(signup, {
      body: { name: "Copy", email: email.toUpperCase(), password: PASSWORD },
    });
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ error: { code: "EMAIL_TAKEN" } });
    expect(browser.cookies.has(SESSION_COOKIE)).toBe(false);
  });

  it("refuses an address that can't receive email", async () => {
    const browser = new Browser();
    const email = "nimal@example.com";
    const response = await browser.send(signup, {
      body: { name: "Nimal", email, password: PASSWORD },
    });
    expect(response.status).toBe(400);
    const { error } = await response.json();
    expect(Object.keys(error.fields)).toEqual(["email"]);
    expect(browser.cookies.has(SESSION_COOKIE)).toBe(false);
    expect(await db.$count(users, eq(users.email, email))).toBe(0);
  });

  it("creates one account when the form is sent twice at the same moment", async () => {
    const browser = new Browser();
    const body = { name: "Twice", email: newEmail(), password: PASSWORD };
    const responses = await Promise.all([
      browser.send(signup, { body }),
      browser.send(signup, { body }),
    ]);
    expect(statusesOf(responses)).toEqual([201, 409]);
  });

  it("says which fields are wrong", async () => {
    const response = await new Browser().send(signup, {
      body: { name: "", email: "nimal", password: "short" },
    });
    expect(response.status).toBe(400);
    const { error } = await response.json();
    expect(Object.keys(error.fields)).toEqual(["name", "email", "password"]);
  });

  it("allows 5 signups per hour from one IP address", async () => {
    const browser = new Browser();
    for (let i = 0; i < 5; i++) await signUpUser(browser);

    const body = { name: "Sixth", email: newEmail(), password: PASSWORD };
    const blocked = await browser.send(signup, { body });
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(3500);

    // Someone at another address isn't affected.
    expect((await new Browser().send(signup, { body })).status).toBe(201);
  });
});

describe("log in", () => {
  it("logs in with the right password", async () => {
    const { id, email } = await signUpUser();
    const browser = new Browser();
    const response = await browser.send(login, { body: { email, password: PASSWORD } });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ user: { id, email } });
    expect(browser.cookies.has(SESSION_COOKIE)).toBe(true);
  });

  it("gives the same answer for a wrong password and an unknown email", async () => {
    const { email } = await signUpUser();
    const browser = new Browser();
    const wrong = await browser.send(login, { body: { email, password: "wrong password" } });
    const unknown = await browser.send(login, {
      body: { email: newEmail(), password: PASSWORD },
    });

    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(await wrong.text()).toBe(await unknown.text());
    expect(browser.cookies.has(SESSION_COOKIE)).toBe(false);
  });

  it("blocks an email after 5 wrong passwords, even for the right one", async () => {
    const { email } = await signUpUser();
    // A new IP address each time: the limit follows the email.
    const tryLogin = (password: string) => new Browser().send(login, { body: { email, password } });

    for (let i = 0; i < 5; i++) expect((await tryLogin("wrong password")).status).toBe(401);
    const blocked = await tryLogin(PASSWORD);
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toMatchObject({ error: { code: "RATE_LIMITED" } });
  });

  it("doesn't count correct logins toward the limit", async () => {
    const { email, browser } = await signUpUser();
    for (let i = 0; i < 6; i++) {
      const response = await browser.send(login, { body: { email, password: PASSWORD } });
      expect(response.status).toBe(200);
    }
  });
});

describe("log out", () => {
  it("removes the session, so private routes answer 401", async () => {
    const { browser } = await signUpUser();
    expect((await browser.send(logOutOthers, { method: "DELETE" })).status).toBe(204);

    expect((await browser.send(logout)).status).toBe(204);
    expect(browser.cookies.has(SESSION_COOKIE)).toBe(false);
    expect((await browser.send(logOutOthers, { method: "DELETE" })).status).toBe(401);
  });
});

describe("requests from other websites", () => {
  it.each([
    ["sign up", signup],
    ["log in", login],
    ["log out", logout],
  ])("are refused by %s", async (_name, route) => {
    const { browser } = await signUpUser();
    for (const origin of ["https://evil.example", null]) {
      const response = await browser.send(route, { origin, body: {} });
      expect(response.status).toBe(403);
    }
    expect(browser.cookies.has(SESSION_COOKIE)).toBe(true);
  });
});
