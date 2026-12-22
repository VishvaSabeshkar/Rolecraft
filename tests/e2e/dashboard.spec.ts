import { analyze, CV, expect, JOB, test } from "./fixtures";

// Every test starts logged in, with a new account.
test.beforeEach(async ({ page, user }) => {
  await page.goto("/dashboard");
  await expect(page.getByText(`Hi ${user.name}`)).toBeVisible();
});

test("the third analysis of the day opens the plans window", async ({ page }) => {
  await analyze(page, "First job");
  // Another tab that still shows "1 of 2 left" after this one has used the last analysis.
  const oldTab = await page.context().newPage();
  await oldTab.goto("/dashboard");
  await analyze(page, "Second job");
  await expect(page.getByText("That's all for today.")).toBeVisible();

  await oldTab.getByLabel("Your CV").fill(CV);
  await oldTab.getByLabel("Job description").fill(JOB);
  await oldTab.getByRole("button", { name: "Analyze CV" }).click();
  const plans = oldTab.getByRole("dialog");
  await expect(plans.getByText("payments are not enabled")).toBeVisible();

  await plans.getByRole("button", { name: "Get Pro" }).click();
  await expect(oldTab.getByText("Payments coming soon.")).toBeVisible();
  await oldTab.keyboard.press("Escape");
  await expect(plans).toBeHidden();
  await expect(oldTab.getByRole("button", { name: "See plans" })).toBeFocused();

  // After a reload the form is still closed, but the window doesn't open by itself again.
  await oldTab.reload();
  await expect(oldTab.getByText("That's all for today.")).toBeVisible();
  await expect(oldTab.getByRole("dialog")).toBeHidden();
});

test("a form with mistakes is explained and never sent", async ({ page }) => {
  let requests = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/api/analyze")) requests++;
  });
  await page.getByLabel("Your CV").fill("Too short");
  await page.getByRole("button", { name: "Analyze CV" }).click();

  await expect(page.getByText("The CV needs at least 100 characters.")).toBeVisible();
  await expect(page.getByText("The job description needs at least 100 characters.")).toBeVisible();
  expect(requests).toBe(0);
});

test("when the AI fails, the text stays in the form and the try isn't lost", async ({ page }) => {
  // The fake AI fails when it reads this text (see lib/ai/mock.ts).
  const failingCv = `${CV} [mock:ai-fail]`;
  await page.getByLabel("Your CV").fill(failingCv);
  await page.getByLabel("Job description").fill(JOB);
  await page.getByRole("button", { name: "Analyze CV" }).click();

  await expect(page.getByText("We couldn't analyze this right now.")).toBeVisible();
  await expect(page.getByLabel("Your CV")).toHaveValue(failingCv);
  await page.reload();
  await expect(page.getByText("2 of 2 left")).toBeVisible();
});

test("the result is shown as plain text, so code inside it can't run", async ({ page }) => {
  await analyze(page, "<img src=x onerror=alert(1)>");
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
});

test.describe("Word upload", () => {
  // mammoth, the package that reads Word files, checks once if it may use eval(). Our security
  // header says no, the browser reports it, and mammoth carries on without it.
  test.use({ allowedProblems: [/^CSP blocked eval /] });

  test("puts the text of a Word file in the form without uploading the file", async ({ page }) => {
    const uploads: string[] = [];
    page.on("request", (request) => {
      if (request.method() !== "GET") uploads.push(request.url());
    });
    await page.getByLabel("Upload a Word file").setInputFiles("tests/e2e/files/sample-cv.docx");

    await expect(page.getByText("Added the text from sample-cv.docx")).toBeVisible();
    await expect(page.getByLabel("Your CV")).toHaveValue(/Python and SQL for reports/);
    expect(uploads).toEqual([]);
  });
});

test("other file types are refused with a clear message", async ({ page }) => {
  await page.getByLabel("Upload a Word file").setInputFiles({
    name: "cv.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("not a Word file"),
  });
  await expect(page.getByText("Choose a Word file that ends in .docx.")).toBeVisible();
});
