import { readFile } from "node:fs/promises";
import { analyze, expect, PASSWORD, test } from "./fixtures";

const NEW_PASSWORD = "a brand new password";

test("log in, change the profile and log out", async ({ page, user }) => {
  await page.context().clearCookies();
  await page.goto("/login");

  await test.step("a wrong password doesn't say which part was wrong", async () => {
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill("wrong password");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText("Invalid email or password.")).toBeVisible();
  });

  await test.step("log in", async () => {
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page).toHaveURL("/dashboard");
  });

  await test.step("change the name and avatar", async () => {
    await page.getByRole("link", { name: `Your account (${user.name})` }).click();
    await page.getByLabel("🚀").check({ force: true });
    await page.getByLabel("Name", { exact: true }).fill("Kamala");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(page.getByText("Profile saved.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Your account (Kamala)" })).toContainText("🚀");
  });

  await test.step("log out", async () => {
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL("/");
    await page.goto("/dashboard");
    await expect(page).toHaveURL("/login");
  });
});

test("a new password logs out the other devices", async ({ page, user, browser, baseURL }) => {
  // The same account on a phone.
  const phone = await browser.newContext({ baseURL });
  const login = await phone.request.post("/api/auth/login", {
    headers: { origin: baseURL! },
    data: { email: user.email, password: PASSWORD },
  });
  expect(login.status()).toBe(200);
  const phonePage = await phone.newPage();
  await phonePage.goto("/dashboard");
  await expect(phonePage).toHaveURL("/dashboard");

  await page.goto("/account/security");
  await page.getByLabel("Current password").fill(PASSWORD);
  await page.getByLabel("New password", { exact: true }).fill(NEW_PASSWORD);
  await page.getByLabel("Confirm new password").fill("something else");
  await page.getByRole("button", { name: "Update password" }).click();
  await expect(page.getByText("The passwords don't match.")).toBeVisible();

  await page.getByLabel("Confirm new password").fill(NEW_PASSWORD);
  await page.getByRole("button", { name: "Update password" }).click();
  await expect(page.getByText("Password changed.")).toBeVisible();

  await phonePage.reload();
  await expect(phonePage).toHaveURL("/login");
  await page.reload();
  await expect(page).toHaveURL("/account/security");
  await phone.close();
});

test("download the data, then delete the account", async ({ page, user }) => {
  await page.goto("/dashboard");
  await analyze(page, "Data Analyst");
  await page.goto("/account/data");

  await test.step("the download holds the analyses, but no secrets", async () => {
    const downloading = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download my data" }).click();
    const text = await readFile(await (await downloading).path(), "utf8");
    expect(JSON.parse(text)).toMatchObject({
      profile: { email: user.email },
      analyses: [{ jobTitle: "Data Analyst", score: 50 }],
    });
    expect(text).not.toContain("passwordHash");
  });

  await test.step("deleting needs the password and a confirmation", async () => {
    await page.getByLabel("Enter your password to confirm").fill(PASSWORD);
    await page.getByRole("button", { name: "Delete my account" }).click();
    await page.getByRole("button", { name: "Delete everything" }).click();
    await expect(page).toHaveURL("/");
  });

  await test.step("the account is really gone", async () => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText("Invalid email or password.")).toBeVisible();
  });
});
