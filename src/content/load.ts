import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Founder, Situation } from "./types";
import { validateFounder, validateSituations } from "./validate";

const DIR = path.join(process.cwd(), "content");

/** Reads every founder file at build time. An invalid file stops the build with a clear message. */
export function loadFounders(): Founder[] {
  const files = readdirSync(path.join(DIR, "founders")).filter((f) => f.endsWith(".json"));
  const list = files.map((file) => {
    const data = JSON.parse(readFileSync(path.join(DIR, "founders", file), "utf8")) as Founder;
    const problems = validateFounder(data, file);
    if (problems.length) throw new Error(`content/founders/${file} has problems:\n- ${problems.join("\n- ")}`);
    return data;
  });
  return list.filter((f) => f.status === "published").sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name));
}

export function loadSituations(founders: Founder[]): Situation[] {
  const { situations } = JSON.parse(readFileSync(path.join(DIR, "situations.json"), "utf8")) as { situations: Situation[] };
  const problems = validateSituations(situations, founders);
  if (problems.length) throw new Error(`content/situations.json has problems:\n- ${problems.join("\n- ")}`);
  return situations;
}
