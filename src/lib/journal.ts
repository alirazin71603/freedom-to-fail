import type { Chapter, Founder } from "@/content/types";
import savedPhotos from "@/content/photos.generated.json";
import savedPortraits from "@/content/portraits.generated.json";

export type Credit = {
  src: string;
  width: number;
  height: number;
  file: string;
  author: string | null;
  license: string;
  licenseUrl: string | null;
  sourceUrl: string;
  /** true when the image loads straight from Wikimedia because the build couldn't download it */
  remote?: boolean;
};
export type ChapterPhoto = Credit & { alt: string; caption: string };

const photos = savedPhotos as Record<string, Credit>;
const portraits = savedPortraits as Record<string, Credit>;

/** Free-licensed photo for a chapter, if the build managed to fetch one. */
export function chapterPhoto(c: Chapter): ChapterPhoto | undefined {
  const p = c.photo;
  const saved = p && photos[p.file];
  return saved ? { ...saved, alt: p.alt, caption: p.caption } : undefined;
}

export function portraitPhoto(slug: string): Credit | undefined {
  return portraits[slug];
}

export const shortName = (f: Pick<Founder, "name">) => f.name.replace("Colonel Harland Sanders", "Colonel Sanders");

const SMALL = new Set(["of", "and", "the", "a", "to", "in"]);
export const titleCase = (t: string) =>
  t
    .toLowerCase()
    .split(" ")
    .map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");

export const storyChapters = (f: Founder): Chapter[] => (f.chapters ?? []).filter((c) => c.kind === "story");

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
export function minutes(f: Founder): number {
  let w = 0;
  storyChapters(f).forEach((c) => c.sections.forEach((s) => s.paragraphs.forEach((p) => (w += words(p)))));
  f.comeback?.steps.forEach((s) => (w += words(s.body)));
  (f.lessons ?? []).forEach((l) => (w += words(l.body + " " + l.practice)));
  return Math.max(1, Math.round(w / 230));
}

/** 1-based positions of source ids in the founder's source list. */
export function citeNumbers(f: Founder, ids: string[] = []): number[] {
  const list = f.sources ?? [];
  return ids.map((id) => list.findIndex((s) => s.id === id) + 1).filter((n) => n > 0);
}

/** Small deterministic number in [0,1) per string, for the slight note tilts. */
export function seeded(str: string, salt = 0): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}
