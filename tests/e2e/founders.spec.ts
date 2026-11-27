import { expect, test } from "@playwright/test";
import { founders, overflow, watch } from "./helpers";

for (const f of founders) {
  test(`${f.slug} page is complete`, async ({ page }) => {
    const errors = watch(page);
    const res = await page.goto(`/founders/${f.slug}`);
    expect(res?.status()).toBe(200);
    expect(await page.locator("section.chap").count()).toBeGreaterThanOrEqual(4);
    await expect(page.locator("#comeback")).toHaveCount(1);
    await expect(page.locator("#lessons")).toHaveCount(1);
    expect(await page.locator("ol.sources li").count()).toBeGreaterThanOrEqual(3);
    // every claim group in every chapter has a visible label
    const sections = await page.locator("section.chap .prose").evaluateAll((els) => els.length);
    expect(await page.locator("section.chap .tag").count()).toBeGreaterThanOrEqual(sections);
    expect(await page.locator(".aside, .glance").count()).toBeGreaterThan(1); // notes, boxes, facts
    await expect(page.getByRole("link", { name: "Send a correction" })).toHaveAttribute("href", `/contact?topic=correction&founder=${f.slug}`);
    expect(await overflow(page)).toBe(0);
    expect(errors()).toEqual([]);
  });
}
