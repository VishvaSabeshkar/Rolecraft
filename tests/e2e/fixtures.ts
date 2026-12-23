import { randomBytes, randomInt } from "node:crypto";
import { test as base, expect, type Page } from "@playwright/test";

export { expect };

// The server really checks the domain, so it must be a real one. Gmail names have at most 30
// characters and these have 45, so an address here can never belong to anyone.
export const EMAIL_PREFIX = `${process.env.E2E_RUN_ID}.`;
export const newEmail = () => `${EMAIL_PREFIX}${randomBytes(4).toString("hex")}@gmail.com`;
export const PASSWORD = "correct horse battery";

// The fake AI finds Python and SQL in this CV, but not Docker and Excel: a score of 50.
export const CV = `I use Python and SQL every day. ${"More about my work. ".repeat(5)}`;
export const JOB = `You know SQL, Python, Docker and Excel. ${"More about the job. ".repeat(5)}`;

type User = { name: string; email: string };
type Fixtures = {
  /** Problems the browser may report in this test, e.g. a known one from a package. */
  allowedProblems: RegExp[];
  watchForProblems: void;
  /** A new account that is already logged in. */
  user: User;
};

export const test = base.extend<Fixtures>({
  // A different made-up address for every test, or the 5-signups-per-hour limit would stop us.
  extraHTTPHeaders: async ({}, provide) => {
    const part = () => randomInt(1, 255);
    await provide({ "x-forwarded-for": `10.${part()}.${part()}.${part()}` });
  },

  allowedProblems: [[], { option: true }],

  // Runs with every test: any console error, crash or blocked file (CSP) makes the test fail.
  watchForProblems: [
    async ({ page, allowedProblems }, provide) => {
      const problems: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });
      page.on("pageerror", (error) => problems.push(String(error)));
      // The console doesn't show every block (a caught eval() stays silent), so ask the page too.
      await page.addInitScript(() => {
        document.addEventListener("securitypolicyviolation", (event) => {
          console.error(`CSP blocked ${event.blockedURI} (${event.effectiveDirective})`);
        });
      });
      await provide();
      const allowed = [
        // The browser logs every 4xx answer. Tests check those answers themselves.
        /^Failed to load resource/,
        // Kaspersky antivirus adds its own script to pages in a visible browser window.
        /\.kaspersky-labs\.com\//,
        ...allowedProblems,
      ];
      const unexpected = problems.filter((text) => !allowed.some((rule) => rule.test(text)));
      expect(unexpected, "problems reported by the browser").toEqual([]);
    },
    { auto: true },
  ],

  // Uses the API, because the signup form has its own test.
  user: async ({ page, baseURL }, provide) => {
    const user = { name: "Nimal", email: newEmail() };
    const response = await page.request.post("/api/auth/signup", {
      headers: { origin: baseURL! },
      data: { ...user, password: PASSWORD },
    });
    expect(response.status()).toBe(201);
    await provide(user);
  },
});

// Fills in the dashboard form and waits for the result.
export async function analyze(page: Page, jobTitle: string) {
  await page.getByLabel("Job title").fill(jobTitle);
  await page.getByLabel("Your CV").fill(CV);
  await page.getByLabel("Job description").fill(JOB);
  await page.getByRole("button", { name: "Analyze CV" }).click();
  await expect(page.getByRole("heading", { name: jobTitle })).toBeVisible();
}
