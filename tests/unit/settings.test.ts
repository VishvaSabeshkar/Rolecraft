import { describe, expect, it } from "vitest";
import { AVATAR_EMOJIS, avatarFor, defaultAvatar } from "@/lib/avatar";
import { parseEnv } from "@/lib/env-schema";
import { formatColomboDateTime } from "@/lib/format";
import { colomboMidnightAfter, toUsage } from "@/lib/services/usage";

const secret = (word: string) => Buffer.alloc(32, word).toString("base64");
const goodEnv = {
  DATABASE_URL: "postgresql://user:db-password@host.example/db?sslmode=require",
  JWT_SECRET: secret("one"),
  HMAC_SECRET: secret("two"),
  GEMINI_API_KEY: "key",
  GEMINI_MODEL: "model",
  APP_URL: "https://rolecraft.example",
};

describe("environment variables", () => {
  it("fills in the defaults: real Gemini and 200 analyses a day", () => {
    expect(parseEnv(goodEnv)).toMatchObject({ AI_PROVIDER: "gemini", GLOBAL_DAILY_CAP: 200 });
  });

  it.each([
    ["a missing secret", { JWT_SECRET: undefined }, "JWT_SECRET"],
    ["a short secret", { HMAC_SECRET: "c2hvcnQ=" }, "HMAC_SECRET"],
    ["the same secret used twice", { HMAC_SECRET: secret("one") }, "must be different"],
    ["a database without encryption", { DATABASE_URL: "postgresql://u:p@h/db" }, "sslmode"],
    ["an empty database address", { DATABASE_URL: "" }, "DATABASE_URL must be"],
    [
      "a copied psql command",
      { DATABASE_URL: "psql 'postgresql://u:p@h/db'" },
      "DATABASE_URL must be",
    ],
    ["an address without http", { APP_URL: "rolecraft.example" }, "APP_URL"],
    ["the fake AI in production", { AI_PROVIDER: "mock", VERCEL_ENV: "production" }, "mock"],
  ])("stops the app for %s", (_name, change, message) => {
    expect(() => parseEnv({ ...goodEnv, ...change })).toThrow(message);
  });

  it("never prints the secret values in the error", () => {
    let message = "";
    try {
      parseEnv({ ...goodEnv, HMAC_SECRET: goodEnv.JWT_SECRET, APP_URL: "wrong" });
    } catch (error) {
      message = String(error);
    }
    expect(message).toContain("APP_URL");
    expect(message).not.toContain(goodEnv.JWT_SECRET);
    expect(message).not.toContain("db-password");
  });
});

describe("Sri Lanka time", () => {
  it("resets the daily limit at the next Colombo midnight (18:30 UTC)", () => {
    expect(colomboMidnightAfter("2026-12-22")).toBe("2026-12-22T18:30:00.000Z");
    expect(colomboMidnightAfter("2026-12-31")).toBe("2026-12-31T18:30:00.000Z");
    expect(colomboMidnightAfter("2028-02-28")).toBe("2028-02-28T18:30:00.000Z");
  });

  it("shows a date in Sri Lanka time, even when it's still yesterday in UTC", () => {
    const text = formatColomboDateTime("2026-12-31T18:30:00.000Z");
    expect(text).toContain("1 Jan 2027");
    expect(text).toMatch(/12:00\s?am/i);
  });

  it("never shows more used analyses than the limit", () => {
    expect(toUsage("2026-12-22", 1)).toMatchObject({ used: 1, limit: 2 });
    expect(toUsage("2026-12-22", 5)).toMatchObject({ used: 2, limit: 2 });
  });
});

describe("avatars", () => {
  it("gives each account the same default every time, until the user picks one", () => {
    const id = "3f2b8c1e-5a7d-4e90-9b1c-6d2f8a4e7c10";
    expect(AVATAR_EMOJIS).toContain(defaultAvatar(id));
    expect(avatarFor({ id, avatar: null })).toBe(defaultAvatar(id));
    expect(avatarFor({ id, avatar: "🚀" })).toBe("🚀");
  });
});
