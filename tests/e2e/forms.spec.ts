import { expect, test } from "@playwright/test";

// These run against a build without service keys, so the forms must explain themselves rather than fail.
test("newsletter explains when signups are not switched on", async ({ page }) => {
  test.skip(Boolean(process.env.BUTTONDOWN_API_KEY), "a real key is set");
  await page.goto("/founders/frederick-smith");
  const form = page.locator(".news").first();
  await form.locator('input[type="email"]').fill("reader@example.com");
  await form.getByRole("button", { name: "Subscribe" }).click();
  await expect(form.getByText("Signups open soon.")).toBeVisible();
});

test("subscribe API rejects bad emails and ignores bots", async ({ request }) => {
  expect((await request.post("/api/subscribe", { data: { email: "nope" } })).status()).toBe(400);
  expect((await request.post("/api/subscribe", { data: { email: "a@b.co", company: "bot" } })).status()).toBe(200);
});

test("contact form keeps the correction context and explains when off", async ({ page }) => {
  test.skip(Boolean(process.env.RESEND_API_KEY), "a real key is set");
  await page.goto("/contact?topic=correction&founder=ray-kroc");
  await expect(page.getByText("About: /founders/ray-kroc")).toBeVisible();
  await expect(page.getByLabel("What is it about?")).toHaveValue("correction");
  await page.getByLabel("Your name").fill("Test Reader");
  await page.getByLabel("Your email").fill("reader@example.com");
  await page.getByLabel("Message").fill("The date in chapter two looks wrong to me.");
  await page.waitForTimeout(2600);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("The form isn't switched on yet.")).toBeVisible();
});

test("contact API validates input", async ({ request }) => {
  expect((await request.post("/api/contact", { data: { name: "", email: "x", message: "hi" } })).status()).toBe(400);
});
