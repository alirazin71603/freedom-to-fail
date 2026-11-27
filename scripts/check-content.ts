/**
 * Content check: run with `npm run check:content` (also part of `npm test`).
 * Fails with a list of problems if any founder file, situation or quiz path is broken.
 */
import { publishedFounders, situations } from "../src/content";
import { quiz, rankQuiz, type QuizCandidate } from "../src/content/quiz";

const problems: string[] = [];
const slugs = new Set(publishedFounders.map((f) => f.slug));

for (const f of publishedFounders) {
  const w = `founder "${f.slug}"`;
  const story = (f.chapters ?? []).filter((c) => c.kind === "story");
  if (story.length < 4) problems.push(`${w}: has ${story.length} story chapters (expected at least 4)`);
  if (!f.comeback || f.comeback.steps.length < 3) problems.push(`${w}: "How they came back" needs at least 3 steps`);
  if ((f.lessons ?? []).length < 2) problems.push(`${w}: needs at least 2 lessons`);
  if ((f.sources ?? []).length < 3) problems.push(`${w}: needs at least 3 sources`);
  (f.related ?? []).forEach((r) => !slugs.has(r) && problems.push(`${w}: related founder "${r}" does not exist`));
  story.forEach((c) => c.sections.forEach((s, i) => !s.status && problems.push(`${w}, chapter "${c.slug}", section ${i + 1}: no claim label`)));
  // the same richness as the original case studies: at least one of each across the story
  const has = (k: "facts" | "breakdown" | "decision" | "callouts") => story.some((c) => (Array.isArray(c[k]) ? (c[k] as unknown[]).length > 0 : Boolean(c[k])));
  if (!has("facts")) problems.push(`${w}: no fact box in any chapter`);
  if (!has("breakdown") && !has("decision")) problems.push(`${w}: no "what went wrong" or "the choice" box`);
  if (!has("callouts")) problems.push(`${w}: no notes (callouts)`);
  (f.sources ?? []).forEach((s) => s.url && !/^https?:\/\//.test(s.url) && problems.push(`${w}: source ${s.id} has an invalid link`));
}

const groups = new Map<string, number>();
publishedFounders.forEach((f) => groups.set(f.group, (groups.get(f.group) ?? 0) + 1));

const candidates: QuizCandidate[] = situations.flatMap((s) =>
  s.picks.map((p) => {
    const f = publishedFounders.find((x) => x.slug === p.founder)!;
    return { founder: f.slug, name: f.name, chapter: p.chapter, headline: "", why: p.why, situation: s.slug, tags: [...f.failureTypes, ...f.lessonTags].join(" | ").toLowerCase() };
  }),
);
let combos = 0;
const walk = (i: number, a: Record<string, string>) => {
  if (i === quiz.length) {
    combos++;
    if (rankQuiz(candidates, a).length < 3) problems.push(`quiz answers ${JSON.stringify(a)} give fewer than 3 suggestions`);
    return;
  }
  quiz[i].options.forEach((o) => walk(i + 1, { ...a, [quiz[i].id]: o.id }));
};
walk(0, {});

console.log(`Checked ${publishedFounders.length} founders, ${situations.length} situations, ${combos} quiz paths. Sections: ${[...groups].map(([g, n]) => `${g}=${n}`).join(" ")}`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Content OK");
