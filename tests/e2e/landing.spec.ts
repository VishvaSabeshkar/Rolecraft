import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

// Test computers differ, so every test says which kind of computer it pretends to be.
// The landing page itself would refuse 3D without a real graphics card.
const pretendToHave = (page: Page, computer: { cores: number }) =>
  page.addInitScript(({ cores }) => {
    Object.defineProperty(navigator, "hardwareConcurrency", { get: () => cores });
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      options?: object,
    ) {
      return Reflect.apply(getContext, this, [
        type,
        { ...options, failIfMajorPerformanceCaveat: false },
      ]);
    } as typeof getContext;
  }, computer);

const GOOD_LAPTOP = { cores: 8 };
const SLOW_LAPTOP = { cores: 4 };

// Set by components/landing/StoryStage.tsx: "flat" is the 2D story, "3d" the moving card.
async function expectStory(page: Page, mode: "flat" | "3d") {
  const stage = page.locator("[data-mode]");
  await expect(stage).toHaveAttribute("data-mode", mode, { timeout: 30_000 });
  await expect(page.locator("canvas")).toHaveCount(mode === "3d" ? 1 : 0);
}

test.describe("3D story", () => {
  test.beforeEach(async ({ page }) => {
    await pretendToHave(page, GOOD_LAPTOP);
    await page.goto("/");
    await expectStory(page, "3d");
  });

  test("runs next to the text, and the header links scroll to a section", async ({ page }) => {
    await expect(page.locator("canvas")).toBeVisible();
    const links = page.getByRole("navigation", { name: "On this page" });
    await links.getByRole("link", { name: "Match score" }).click();
    await expect(
      page.getByRole("heading", { name: "Get your resume match score" }),
    ).toBeInViewport();
    await expect(page).toHaveURL("/");
  });

  test("becomes 2D in a narrow window and 3D again in a wide one", async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 800 });
    await expectStory(page, "flat");
    await page.setViewportSize({ width: 1280, height: 720 });
    await expectStory(page, "3d");
  });

  test("becomes 2D when the graphics card gives up", async ({ page }) => {
    await page.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
      canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    });
    await expectStory(page, "flat");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

test.describe("2D story", () => {
  test("is used on a slow computer", async ({ page }) => {
    await pretendToHave(page, SLOW_LAPTOP);
    await page.goto("/", { waitUntil: "networkidle" });
    await expectStory(page, "flat");
  });

  test("is used for people who prefer less motion", async ({ page }) => {
    await pretendToHave(page, GOOD_LAPTOP);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    await expectStory(page, "flat");
  });

  test("is used on a phone", async ({ page }) => {
    await pretendToHave(page, GOOD_LAPTOP);
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto("/", { waitUntil: "networkidle" });
    await expectStory(page, "flat");
  });
});
