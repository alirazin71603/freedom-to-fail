import { expect, test } from "@playwright/test";

test("the CMS page and its config are served", async ({ page, request }) => {
  const res = await page.goto("/admin");
  expect(res?.status()).toBe(200);
  expect(page.url()).toContain("/admin/index.html");
  const cfg = await request.get("/admin/config.yml");
  expect(cfg.status()).toBe(200);
  const text = await cfg.text();
  expect(text).toContain("folder: content/founders");
  expect(text).toContain("auth_endpoint: api/auth");
});

test("CMS login explains when GitHub login is not set up", async ({ request }) => {
  test.skip(Boolean(process.env.GITHUB_CLIENT_ID), "real login configured");
  const r = await request.get("/api/auth", { maxRedirects: 0 });
  expect(r.status()).toBe(503);
});

test("CMS callback refuses a request without a valid state", async ({ request }) => {
  const r = await request.get("/api/callback?code=abc&state=wrong");
  expect(await r.text()).toContain("authorization:github:error");
});
