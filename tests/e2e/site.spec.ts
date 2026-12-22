import type { Page } from "@playwright/test";
import { analyze, expect, test } from "./fixtures";

const PRIVATE_PAGES = [
  "/dashboard",
  "/history",
  "/how-it-works",
  "/account",
  "/account/security",
  "/account/sharing",
  "/account/data",
];

// Opens a page and makes sure we weren't sent somewhere else.
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page).toHaveURL(path);
}

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 700 } });

  async function expectNoSidewaysScroll(page: Page, path: string) {
    await open(page, path);
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(extra, `pixels too wide on ${path}`).toBe(0);
  }

  test("public pages don't scroll sideways", async ({ page }) => {
    for (const path of ["/", "/login", "/signup", "/privacy"]) {
      await expectNoSidewaysScroll(page, path);
    }
  });

  test("private pages don't scroll sideways", async ({ page, user }) => {
    await page.goto("/dashboard");
    await expect(page.getByText(`Hi ${user.name}`)).toBeVisible();
    await analyze(page, "Data Analyst");
    await page.goto("/history");
    const report = await page.getByRole("link", { name: /Data Analyst/ }).getAttribute("href");

    for (const path of [...PRIVATE_PAGES, report!]) await expectNoSidewaysScroll(page, path);
  });
});

test.describe("search results", () => {
  const robots = (page: Page) => page.locator('meta[name="robots"]');

  test("may show the landing page, but no other public page", async ({ page }) => {
    await open(page, "/");
    await expect(robots(page)).toHaveCount(0);
    for (const path of ["/login", "/signup", "/privacy"]) {
      await open(page, path);
      await expect(robots(page), path).toHaveAttribute("content", /noindex/);
    }
  });

  test("never show private pages", async ({ page, user }) => {
    expect(user.email).toBeTruthy(); // Logged in, so the pages really open.
    for (const path of PRIVATE_PAGES) {
      await open(page, path);
      await expect(robots(page), path).toHaveAttribute("content", /noindex/);
    }
  });
});

test("every answer carries the security headers", async ({ request }) => {
  for (const path of ["/", "/login", "/a-page-that-does-not-exist", "/robots.txt"]) {
    const headers = (await request.get(path)).headers();
    const csp = headers["content-security-policy"] ?? "";
    expect(csp, path).toContain("default-src 'self'");
    expect(csp, path).toContain("frame-ancestors 'none'");
    expect(csp, path).not.toContain("unsafe-eval");
    expect(headers, path).toMatchObject({
      "strict-transport-security": "max-age=63072000; includeSubDomains",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      "permissions-policy": "camera=(), microphone=(), geolocation=()",
    });
    expect(headers["x-powered-by"], path).toBeUndefined();
  }
});

test("a wrong address shows our own 404 page", async ({ page }) => {
  const response = await page.goto("/a-page-that-does-not-exist");
  expect(response!.status()).toBe(404);
  await expect(page.getByText("This page is a 0% match.")).toBeVisible();
});
