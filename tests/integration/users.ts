import { randomUUID } from "node:crypto";
import { expect } from "vitest";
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
