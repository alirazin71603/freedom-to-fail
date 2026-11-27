import { expect, test } from "@playwright/test";
import { founders, overflow, watch } from "./helpers";

test("the wall shows every founder in five even sections", async ({ page }) => {
  const errors = watch(page);
  await page.goto("/");
  await expect(page.locator(".board .plink")).toHaveCount(founders.length);
  await expect(page.locator(".row")).toHaveCount(5);
  for (const row of await page.locator(".row").all()) await expect(row.locator(".plink")).toHaveCount(founders.length / 5);
  expect(await overflow(page)).toBe(0);
  expect(errors()).toEqual([]);
});

test("walking into a story and back out rings the portrait", async ({ page }) => {
  await page.goto("/");
  const card = page.locator('.plink[data-founder="ray-kroc"]');
  await card.scrollIntoViewIfNeeded();
  await card.click();
  await page.waitForURL("**/founders/ray-kroc");
  await expect(page.locator("h1")).toContainText("Ray Kroc");
  await page.getByRole("link", { name: "← Back to the founder wall" }).click();
  await page.waitForURL((u) => u.pathname === "/");
  await expect(page.locator('.plink[data-founder="ray-kroc"] .frame.ring')).toHaveCount(1, { timeout: 6000 });
});

test("search finds a chapter-level match", async ({ page }) => {
  await page.goto("/");
  await page.locator("#q").fill("pixar");
  await expect(page.locator(".results li").first()).toBeVisible();
});

test("phone menu opens, links work, and Escape closes it", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "phone only");
  await page.goto("/");
  const btn = page.getByRole("button", { name: "Open menu" });
  await btn.click();
  await expect(page.getByRole("navigation", { name: "Site menu" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("navigation", { name: "Site menu" })).toBeHidden();
  await page.goto("/explore");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation", { name: "Site menu" }).getByRole("link", { name: "Find your founder" }).click();
  await page.waitForURL("**/quiz");
});
