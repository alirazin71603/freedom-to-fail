import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "@playwright/test";

export const founders = readdirSync(path.join(process.cwd(), "content/founders"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(path.join(process.cwd(), "content/founders", f), "utf8")) as { slug: string; name: string; status: string; group: string })
  .filter((f) => f.status === "published");

/** Collects page errors, console errors and failed requests (with their address); call errors() at the end. */
export function watch(page: Page) {
  const list: string[] = [];
  const thirdParty = /\/_vercel\/|plausible\.io|giscus\.app/;
  page.on("pageerror", (e) => list.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && list.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && !thirdParty.test(r.url()) && list.push(`${r.status()} ${r.url()}`));
  return () => list;
}

export const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
