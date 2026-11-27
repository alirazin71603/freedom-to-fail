import type { Chapter, Collection, Founder, FounderGroup, Situation, Source } from "./types";
import { libraryStubs } from "./library";
import { loadFounders, loadSituations } from "./load";

/** Published case studies, read from /content/founders/*.json, in wall order. */
export const publishedFounders: Founder[] = loadFounders();

const publishedSlugs = new Set(publishedFounders.map((f) => f.slug));
/** Library entries not yet published. */
export const upcomingFounders: Founder[] = libraryStubs.filter((s) => !publishedSlugs.has(s.slug));

export const allFounders: Founder[] = [...publishedFounders, ...upcomingFounders];

export const groupLabels: Record<FounderGroup, string> = {
  A: "Technology & Business Icons",
  B: "Rejection, Persistence & Reinvention",
  C: "Building Businesses Against the Odds",
  D: "Startup Failures, Pivots & Comebacks",
  E: "Other Business Journeys",
};

export function getFounder(slug: string): Founder | undefined {
  return allFounders.find((f) => f.slug === slug);
}

export function getChapter(founder: Founder, slug: string): Chapter | undefined {
  return founder.chapters?.find((c) => c.slug === slug);
}

export function getSources(founder: Founder, ids: string[]): Source[] {
  const map = new Map((founder.sources ?? []).map((s) => [s.id, s]));
  return ids.map((id) => map.get(id)).filter((s): s is Source => Boolean(s));
}

export function sourceIndex(founder: Founder, id: string): number {
  return (founder.sources ?? []).findIndex((s) => s.id === id) + 1;
}

export const collections: Collection[] = [
  {
    slug: "the-rejected",
    title: "The Rejected",
    description: "People who heard 'no' from manufacturers, employers, exam boards or distributors, and what they did next.",
    members: [
      { slug: "sara-blakely", why: "Hosiery mills turned down her prototype." },
      { slug: "jack-ma", why: "Failed the gaokao twice; recalls dozens of job rejections." },
      { slug: "walt-disney", why: "His distributor cut his fee and took his character." },
    ],
  },
  {
    slug: "the-comebacks",
    title: "The Comebacks",
    description: "People who lost the thing they had built, and later built something bigger.",
    members: [
      { slug: "steve-jobs", why: "Pushed out of Apple in 1985; back as CEO in 1997." },
      { slug: "colonel-sanders", why: "Lost his café at 66; built a franchise network." },
      { slug: "walt-disney", why: "From a bankrupt studio to Snow White." },
    ],
  },
  {
    slug: "the-failed-experiments",
    title: "The Failed Experiments",
    description: "Ventures and products that didn't work, and what each one taught the founder.",
    members: [
      { slug: "steve-jobs", why: "Apple III, Lisa, and the NeXT computer." },
      { slug: "walt-disney", why: "Laugh-O-Gram Studio, bankrupt in 1923." },
      { slug: "jack-ma", why: "China Pages, lost to a state-backed rival." },
    ],
  },
  {
    slug: "the-reinventors",
    title: "The Reinventors",
    description: "People who changed what their business was, not just how hard they worked at it.",
    members: [
      { slug: "steve-jobs", why: "NeXT went from hardware to software; Pixar from hardware to films." },
      { slug: "colonel-sanders", why: "From restaurant owner to franchisor." },
    ],
  },
  {
    slug: "the-late-starters",
    title: "The Late Starters",
    description: "Proof that the clock is not the deciding factor.",
    members: [{ slug: "colonel-sanders", why: "Turned to franchising full time at 66." }],
  },
  {
    slug: "the-underdogs",
    title: "The Underdogs",
    description: "Founders with no money, no industry experience or no connections at the start.",
    members: [
      { slug: "sara-blakely", why: "$5,000, no fashion experience, and a patent she wrote herself." },
      { slug: "jack-ma", why: "An English teacher with no tech background." },
    ],
  },
  {
    slug: "the-unexpected-pivots",
    title: "The Unexpected Pivots",
    description: "Sometimes the side project becomes the business.",
    members: [
      { slug: "colonel-sanders", why: "A single franchise deal became the whole company." },
      { slug: "jack-ma", why: "From online directory to B2B marketplace to consumer e-commerce." },
      { slug: "walt-disney", why: "After losing Oswald, the studio built around a character it owned." },
    ],
  },
];

/** "What are you going through?" situations and their chapter picks, from /content/situations.json. */
export const situations: Situation[] = loadSituations(publishedFounders);

export function searchIndex() {
  return allFounders.map((f) => ({
    slug: f.slug,
    name: f.name,
    role: f.role,
    status: f.status,
    initials: f.initials,
    group: f.group,
    industry: f.industry,
    companies: f.companies,
    failureTypes: f.failureTypes,
    lessonTags: f.lessonTags,
    descriptor: f.descriptor,
    haystack: [f.name, f.role, f.industry, ...f.companies, ...f.failureTypes, ...f.lessonTags, f.summary ?? ""]
      .join(" ")
      .toLowerCase(),
  }));
}

export type SearchEntry = ReturnType<typeof searchIndex>[number];

export const allFailureTypes = Array.from(new Set(publishedFounders.flatMap((f) => f.failureTypes))).sort();
