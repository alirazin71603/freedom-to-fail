import { publishedFounders } from "@/content";
import type { WallSearchEntry } from "@/components/WallSearch";
import { shortName, storyChapters } from "@/lib/journal";

/** Full-text index for "Search the wall", served as a static JSON file so the wall page stays light. */
export function searchEntries(): WallSearchEntry[] {
  return publishedFounders.map((f) => ({
    slug: f.slug,
    name: shortName(f),
    role: f.role,
    hay: [f.name, f.role, f.industry, ...f.companies, ...f.failureTypes, ...f.lessonTags, f.summary ?? ""].join(" ").toLowerCase(),
    chapters: storyChapters(f).map((c) => ({
      slug: c.slug,
      number: c.number,
      headline: c.headline,
      hay: (c.headline + " " + c.dek + " " + c.sections.map((s) => s.paragraphs.join(" ")).join(" ")).toLowerCase(),
    })),
  }));
}
