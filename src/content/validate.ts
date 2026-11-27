import type { Founder, Situation } from "./types";

const STATUS = ["verified", "recollection", "reported", "interpretation", "disputed"];
const TYPES = ["book", "autobiography", "speech", "interview", "article", "documentary", "company", "archive", "press-release"];
const GROUPS = ["A", "B", "C", "D", "E"];

/** Checks one founder file. Returns a list of human-readable problems (empty = fine). */
export function validateFounder(f: Founder, file = ""): string[] {
  const p: string[] = [];
  const need = (ok: unknown, msg: string) => !ok && p.push(msg);
  need(f.slug && /^[a-z0-9-]+$/.test(f.slug), "slug must be lower-case letters, numbers and dashes");
  if (file) need(file === `${f.slug}.json`, `file name should be ${f.slug}.json`);
  need(f.name, "name is missing");
  need(f.role, "role is missing");
  need(GROUPS.includes(f.group), "group must be A, B, C, D or E");
  need(f.descriptor, "descriptor (the line on the wall) is missing");
  need(Array.isArray(f.chapters) && f.chapters.length > 0, "at least one chapter is needed");
  const ids = new Set((f.sources ?? []).map((s) => s.id));
  need(ids.size === (f.sources ?? []).length, "two sources share the same id");
  (f.sources ?? []).forEach((s) => {
    need(s.title, `source ${s.id} has no title`);
    need(TYPES.includes(s.type), `source ${s.id} has an unknown type "${s.type}"`);
  });
  const cite = (where: string, list: string[] = []) => list.forEach((id) => need(ids.has(id), `${where} cites "${id}", which is not in the source list`));
  const slugs = new Set<string>();
  (f.chapters ?? []).forEach((c) => {
    const w = `chapter "${c.slug}"`;
    need(c.slug && !slugs.has(c.slug), `${w}: chapter slugs must be unique`);
    slugs.add(c.slug);
    need(c.headline, `${w}: headline is missing`);
    need(Array.isArray(c.sections), `${w}: sections list is missing`);
    if (c.kind === "story") need(c.sections?.length, `${w}: a story chapter needs at least one section`);
    c.sections?.forEach((s, i) => {
      need(s.paragraphs?.length, `${w}, section ${i + 1}: has no paragraphs`);
      need(!s.status || STATUS.includes(s.status), `${w}, section ${i + 1}: unknown claim label "${s.status}"`);
      cite(`${w}, section ${i + 1}`, s.sourceIds);
    });
    cite(w, c.sourceIds);
    cite(`${w} fact box`, c.facts?.flatMap((x) => x.sourceIds));
    cite(`${w} breakdown`, c.breakdown?.sourceIds);
    cite(`${w} decision`, c.decision?.sourceIds);
    if (c.quote) cite(`${w} quote`, [c.quote.sourceId]);
    if (c.decision) need(c.decision.options.filter((o) => o.chosen).length <= 1, `${w}: a decision can have only one chosen option`);
  });
  f.comeback?.steps.forEach((s, i) => cite(`comeback step ${i + 1}`, s.sourceIds));
  return p;
}

export function validateSituations(list: Situation[], founders: Founder[]): string[] {
  const p: string[] = [];
  list.forEach((s) =>
    s.picks.forEach((x) => {
      const f = founders.find((y) => y.slug === x.founder);
      if (!f) p.push(`${s.slug}: no published founder "${x.founder}"`);
      else if (!f.chapters?.some((c) => c.slug === x.chapter)) p.push(`${s.slug}: ${x.founder} has no chapter "${x.chapter}"`);
    }),
  );
  return p;
}
