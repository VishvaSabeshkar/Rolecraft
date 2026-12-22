import { randomUUID } from "node:crypto";
import { expect } from "vitest";
import { POST as analyze } from "@/app/api/analyze/route";
import { POST as signup } from "@/app/api/auth/signup/route";
import { Browser, TEST_EMAIL_DOMAIN } from "./browser";

export const PASSWORD = "correct horse battery";

export const newEmail = () => `${randomUUID()}@${TEST_EMAIL_DOMAIN}`;

// Creates an account through the real signup route. The browser is logged in afterwards.
export async function signUpUser(browser = new Browser()) {
  const email = newEmail();
  const response = await browser.send(signup, {
    body: { name: "Test User", email, password: PASSWORD },
  });
  expect(response.status).toBe(201);
  const { user } = (await response.json()) as { user: { id: string } };
  return { id: user.id, email, browser };
}

// The fake AI finds Python and SQL in this CV, but not Docker and Excel: a score of 50.
export const ANALYZE_FORM = {
  jobTitle: "Data Analyst",
  cvText: `private CV line: I use Python and SQL every day. ${"More about my work. ".repeat(5)}`,
  jobDescription: `private job line: SQL, Python, Docker, Excel. ${"More about the job. ".repeat(5)}`,
};

// Makes one analysis through the real route and returns its id.
export async function createAnalysis(browser: Browser): Promise<string> {
  const response = await browser.send(analyze, { body: ANALYZE_FORM });
  expect(response.status).toBe(201);
  const { analysis } = (await response.json()) as { analysis: { id: string } };
  return analysis.id;
}
