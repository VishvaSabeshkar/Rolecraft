import { eq } from "drizzle-orm";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { POST as analyze } from "@/app/api/analyze/route";
import { MOCK_FAIL_TRIGGER } from "@/lib/ai/mock";
import { db } from "@/lib/db/client";
import { reserveGlobalSlot } from "@/lib/db/queries/usage";
import { analyses, usageDaily, usageGlobal } from "@/lib/db/schema";
import { getUsage } from "@/lib/services/usage";
import { Browser } from "./browser";
import { ANALYZE_FORM, signUpUser } from "./users";

const failingForm = { ...ANALYZE_FORM, cvText: `${ANALYZE_FORM.cvText} ${MOCK_FAIL_TRIGGER}` };
const savedFor = (userId: string) => db.select().from(analyses).where(eq(analyses.userId, userId));

describe("analyze", () => {
  it("returns the result and how many analyses are used", async () => {
    const { browser } = await signUpUser();
    const response = await browser.send(analyze, { body: ANALYZE_FORM });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      analysis: {
        id: expect.any(String),
        jobTitle: "Data Analyst",
        score: 50,
        matchedSkills: ["Python", "SQL"],
        missingSkills: ["Docker", "Excel"],
        tips: [expect.any(String), expect.any(String), expect.any(String)],
        createdAt: expect.stringMatching(/^\d{4}-.*Z$/),
      },
      usage: { used: 1, limit: 2, resetsAt: expect.stringContaining("T18:30:00.000Z") },
    });
  });

  it("saves the result, but never the CV or the job description", async () => {
    const { id, browser } = await signUpUser();
    await browser.send(analyze, { body: ANALYZE_FORM });

    const rows = await savedFor(id);
    expect(rows).toHaveLength(1);
    const saved = JSON.stringify(rows);
    expect(saved).toContain("Data Analyst");
    expect(saved).not.toContain("private CV line");
    expect(saved).not.toContain("private job line");
  });

  it("refuses logged-out visitors, other websites and bad forms, without using a try", async () => {
    const { id, browser } = await signUpUser();
    const loggedOut = await new Browser().send(analyze, { body: ANALYZE_FORM });
    expect(loggedOut.status).toBe(401);

    const evil = { body: ANALYZE_FORM, origin: "https://evil.example" };
    expect((await browser.send(analyze, evil)).status).toBe(403);

    const tooShort = await browser.send(analyze, { body: { ...ANALYZE_FORM, cvText: "short" } });
    expect(tooShort.status).toBe(400);
    expect((await getUsage(id)).used).toBe(0);
  });

  it("gives the try back when the AI fails", async () => {
    const { id, browser } = await signUpUser();
    const response = await browser.send(analyze, { body: failingForm });

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: { code: "AI_UNAVAILABLE" } });
    expect((await getUsage(id)).used).toBe(0);
    expect(await savedFor(id)).toHaveLength(0);
  });
});

describe("the daily limit", () => {
  it("allows 2 analyses, then says when it resets", async () => {
    const { browser } = await signUpUser();
    for (let i = 0; i < 2; i++) {
      expect((await browser.send(analyze, { body: ANALYZE_FORM })).status).toBe(201);
    }
    const third = await browser.send(analyze, { body: ANALYZE_FORM });
    expect(third.status).toBe(429);
    const { error } = await third.json();
    expect(error.code).toBe("LIMIT_REACHED");
    expect(new Date(error.resetsAt).getTime()).toBeGreaterThan(Date.now());
  });

  it("allows only 2 when 6 requests arrive at once", async () => {
    const { id, browser } = await signUpUser();
    const responses = await Promise.all(
      Array.from({ length: 6 }, () => browser.send(analyze, { body: ANALYZE_FORM })),
    );
    const statuses = responses.map((response) => response.status).sort();
    expect(statuses).toEqual([201, 201, 429, 429, 429, 429]);
    expect(await savedFor(id)).toHaveLength(2);
  });

  it("starts again the next day", async () => {
    const { id, browser } = await signUpUser();
    for (let i = 0; i < 2; i++) await browser.send(analyze, { body: ANALYZE_FORM });
    // Pretend both analyses were made yesterday.
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000 + 5.5 * 60 * 60 * 1000);
    await db
      .update(usageDaily)
      .set({ day: yesterday.toISOString().slice(0, 10) })
      .where(eq(usageDaily.userId, id));

    expect((await browser.send(analyze, { body: ANALYZE_FORM })).status).toBe(201);
    expect((await getUsage(id)).used).toBe(1);
  });
});

describe("the site-wide daily cap", () => {
  // A date far in the future, so this never touches the real counters.
  const day = "2999-01-01";
  afterAll(() => db.delete(usageGlobal).where(eq(usageGlobal.day, day)));
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("never goes over the cap, even when requests arrive at once", async () => {
    await db.delete(usageGlobal).where(eq(usageGlobal.day, day));
    const reserved = await Promise.all(Array.from({ length: 10 }, () => reserveGlobalSlot(day, 3)));
    expect(reserved.filter(Boolean)).toHaveLength(3);
  });

  it("says the site is busy and doesn't use up the user's try", async () => {
    const { id, browser } = await signUpUser();
    // One analysis today already fills a cap of 1.
    await browser.send(analyze, { body: ANALYZE_FORM });

    vi.stubEnv("GLOBAL_DAILY_CAP", "1");
    vi.resetModules();
    const { POST: analyzeWithLowCap } = await import("@/app/api/analyze/route");
    const response = await browser.send(analyzeWithLowCap, { body: ANALYZE_FORM });

    expect(response.status).toBe(503);
    expect(await response.text()).toContain("RoleCraft is busy today");
    expect((await getUsage(id)).used).toBe(1);
  });
});

describe("keeping data only as long as needed", () => {
  it("deletes analyses older than 12 months when a new one is made", async () => {
    const { id, browser } = await signUpUser();
    const monthsAgo = (months: number) => {
      const date = new Date();
      date.setMonth(date.getMonth() - months);
      return date;
    };
    const old = {
      userId: id,
      score: 1,
      matchedSkills: [],
      missingSkills: [],
      tips: [],
      model: "x",
    };
    await db.insert(analyses).values([
      { ...old, jobTitle: "13 months old", createdAt: monthsAgo(13) },
      { ...old, jobTitle: "11 months old", createdAt: monthsAgo(11) },
    ]);

    await browser.send(analyze, { body: ANALYZE_FORM });
    const titles = (await savedFor(id)).map((row) => row.jobTitle).sort();
    expect(titles).toEqual(["11 months old", "Data Analyst"]);
  });
});
