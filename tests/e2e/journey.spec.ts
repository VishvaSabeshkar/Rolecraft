import { analyze, expect, newEmail, PASSWORD, test } from "./fixtures";

test("sign up, analyze, find it in the history, share it, delete it", async ({ page, browser }) => {
  await test.step("the landing page leads a new visitor to sign up", async () => {
    await page.goto("/");
    await page.getByRole("link", { name: "Analyze free" }).first().click();
    await expect(page).toHaveURL("/login");
    await page.getByRole("link", { name: "Create an account" }).click();
    await expect(page).toHaveURL("/signup");
  });

  await test.step("an address that can't receive email is refused", async () => {
    await page.getByLabel("Name").fill("Nimal");
    await page.getByLabel("Email").fill("nimal@example.com");
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText("This address can't receive email.")).toBeVisible();
    await expect(page).toHaveURL("/signup");
  });

  await test.step("sign up", async () => {
    await page.getByLabel("Email").fill(newEmail());
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL("/dashboard");
    await expect(page.getByText("Hi Nimal")).toBeVisible();
    await expect(page.getByText("2 of 2 left")).toBeVisible();
  });

  await test.step("analyze a CV", async () => {
    await analyze(page, "Data Analyst");
    await expect(page.getByText("Partial match.")).toBeVisible();
    await expect(page.getByText("1 of 2 left")).toBeVisible();
    await expect(page.getByText("Docker", { exact: true })).toBeVisible();
  });

  await test.step("open it from the history", async () => {
    await page.getByRole("link", { name: "History" }).click();
    await page.getByRole("link", { name: /Data Analyst/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Data Analyst" })).toBeVisible();
  });

  const link = await test.step("create a share link", async () => {
    await page.getByRole("button", { name: "Create share link" }).click();
    await expect(page.getByText("Share link created.")).toBeVisible();
    return page.getByLabel("Share link").inputValue();
  });

  // A second browser without any login, like a recruiter who got the link.
  const visitor = await browser.newContext();
  const visitorPage = await visitor.newPage();

  await test.step("a visitor can read the report, but not who made it", async () => {
    const response = await visitorPage.goto(link);
    expect(response!.headers()["x-robots-tag"]).toBe("noindex");
    await expect(visitorPage.getByRole("heading", { level: 1 })).toHaveText("Data Analyst");
    await expect(visitorPage.getByText("Docker", { exact: true })).toBeVisible();
    expect(await visitorPage.content()).not.toContain("Nimal");
  });

  await test.step("the link stops working when sharing stops", async () => {
    await page.getByRole("button", { name: "Stop sharing" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Stop sharing" }).click();
    await expect(page.getByText("Sharing stopped.")).toBeVisible();

    const response = await visitorPage.reload();
    expect(response!.status()).toBe(404);
    await expect(visitorPage.getByText("This page is a 0% match.")).toBeVisible();
    await visitor.close();
  });

  await test.step("delete the analysis", async () => {
    await page.getByRole("button", { name: "Delete analysis" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page).toHaveURL("/history");
    await expect(page.getByText("No analyses yet")).toBeVisible();
  });
});

test("private pages send logged-out visitors to the login page", async ({ page }) => {
  for (const path of ["/dashboard", "/history", "/how-it-works", "/account", "/account/data"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/login");
  }
});
