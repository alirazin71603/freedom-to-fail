import { expect, test } from "@playwright/test";

test("quiz gives three chapters and a shareable link", async ({ page }) => {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "Running a business that's struggling" }).click();
  await page.getByRole("button", { name: "Money is running out" }).click();
  await page.getByRole("button", { name: "Ways to find money or buy time" }).click();
  const links = page.locator(".quiz-res a");
  await expect(links).toHaveCount(3);
  expect(page.url()).toContain("#stage=running&pain=money&need=money");
  await page.reload();
  await expect(page.locator(".quiz-res a")).toHaveCount(3);
  const href = await links.first().getAttribute("href");
  await links.first().click();
  await page.waitForURL(`**${href}`);
});

test("back and start over work", async ({ page }) => {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "Early days: still proving the idea" }).click();
  await page.getByRole("button", { name: "← Back" }).click();
  await expect(page.getByRole("heading", { name: "Where are you right now?" })).toBeVisible();
  await page.goto("/quiz#stage=idea&pain=tired&need=keep");
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByText("Question 1 of 3")).toBeVisible();
});
