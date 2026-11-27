/**
 * FREEDOM TO FAIL — content model.
 * Every founder is one JSON file in /content/founders, edited by hand or in the CMS (/admin).
 * Pages are generic templates that render whatever a founder file contains.
 */

/** How certain / what kind of claim this is. Shown to readers as a label. */
export type ClaimStatus =
  | "verified" // documented by records or multiple independent credible sources
  | "recollection" // the founder's own account (speech, memoir, interview)
  | "reported" // credible journalism / biography, not independently confirmed here
  | "interpretation" // editorial analysis by FREEDOM TO FAIL
  | "disputed"; // widely repeated but unconfirmed or contradicted

export type SourceType =
  | "book"
  | "autobiography"
  | "speech"
  | "interview"
  | "article"
  | "documentary"
  | "company"
  | "archive"
  | "press-release";

export interface Source {
  id: string;
  title: string;
  author?: string;
  publisher?: string;
  year?: string;
  type: SourceType;
  url?: string;
  /** What this source is used for / caveats about it. */
  note?: string;
}

export type EventKind = "milestone" | "setback" | "decision" | "context";

export interface TimelineEvent {
  year: string;
  date?: string;
  title: string;
  detail: string;
  kind: EventKind;
  status: ClaimStatus;
  /** Chapter slug this event belongs to (used to highlight in the reader). */
  chapter?: string;
  sourceIds: string[];
}

export interface Fact {
  label: string;
  value: string;
  status: ClaimStatus;
  sourceIds: string[];
}

export interface FailureBreakdown {
  situation: string;
  decision: string;
  challenge: string;
  consequence: string;
  response: string;
  sourceIds: string[];
}

export interface DecisionAnalysis {
  question: string;
  options: { label: string; note: string; chosen?: boolean }[];
  outcome: string;
  status: ClaimStatus;
  sourceIds: string[];
}

export interface Quote {
  /** Short, verified wording only (kept well under 15 words). */
  text: string;
  speaker: string;
  context: string;
  sourceId: string;
}

export interface Callout {
  tone: "disputed" | "note" | "honesty";
  title: string;
  body: string;
  sourceIds?: string[];
}

export interface Section {
  heading?: string;
  paragraphs: string[];
  status?: ClaimStatus;
  sourceIds?: string[];
}

export interface Lesson {
  title: string;
  body: string;
  /** Concrete "do this" line for a founder in a similar spot. */
  practice: string;
}

export interface JourneyStep {
  label: string;
  years: string;
  kind: "start" | "venture" | "job" | "setback" | "pivot" | "success";
  note: string;
}

export type ChapterKind = "story" | "lessons" | "sources";

export interface Chapter {
  slug: string;
  number: string; // "01"
  title: string; // "THE FALL"
  kind: ChapterKind;
  kicker: string; // tiny label above headline
  headline: string; // editorial headline
  dek: string; // standfirst
  years?: string;
  sections: Section[];
  facts?: Fact[];
  breakdown?: FailureBreakdown;
  decision?: DecisionAnalysis;
  quote?: Quote;
  callouts?: Callout[];
  showJourney?: boolean;
  /** Wikimedia Commons photo shown beside the chapter; fetched at build time if free-licensed. */
  photo?: { file: string; alt: string; caption: string };
  sourceIds: string[];
}

/* ---------- Wall composition (desktop canvas, % coordinates) ---------- */

export type NoteColor = "yellow" | "blue" | "white";
export type PinColor = "red" | "blue";

export interface NotePlacement {
  chapter: string; // chapter slug
  x: number; // left %, 0–100 of the wall canvas
  y: number; // top %
  rotate: number; // degrees
  color: NoteColor;
  pin: PinColor;
  size?: "sm" | "md" | "lg";
  /** Short handwritten line under the title — must be factual. */
  scribble?: string;
  tape?: boolean;
}

export interface Connector {
  /** A point in % of canvas, or a chapter slug (resolves to that note's push pin). */
  from: [number, number] | string;
  to: [number, number] | string;
  bend?: number; // perpendicular curve offset in %
  style: "string" | "arrow" | "dashed";
}

export interface Annotation {
  x: number;
  y: number;
  text: string;
  rotate?: number;
  size?: "sm" | "md" | "lg";
  align?: "left" | "right" | "center";
}

export interface WallLayout {
  portrait: { x: number; y: number; width: number }; // % of canvas, centered on x/y
  name: { lines: string[]; y: number }; // oversized type
  accentDot?: { x: number; y: number; size: number };
  notes: NotePlacement[];
  connectors: Connector[];
  annotations: Annotation[];
}

/* ---------- Founder ---------- */

export type FounderGroup = "A" | "B" | "C" | "D" | "E";

export interface Portrait {
  /** Path under /public (e.g. /portraits/steve-jobs.webp). Leave undefined until a real commissioned sketch exists. */
  src?: string;
  alt: string;
  artist?: string;
  /** License / reference-photo credit for the commissioned sketch. */
  credit?: string;
}

export interface Founder {
  slug: string;
  name: string;
  /** Used on walls: "JOBS", "SANDERS". */
  wallName: string;
  initials: string;
  /** Accurate role — founder, co-founder, investor, executive. */
  role: string;
  companies: string[];
  industry: string;
  group: FounderGroup;
  status: "published" | "in-research";
  descriptor: string; // short factual hook for the master wall
  lifespan?: string;
  portrait: Portrait;
  failureTypes: string[];
  lessonTags: string[];
  summary?: string;
  /** Honest notes about what the evidence does and does not support. */
  researchNotes?: string[];
  wall?: WallLayout;
  timeline?: TimelineEvent[];
  journey?: JourneyStep[];
  chapters?: Chapter[];
  lessons?: Lesson[];
  sources?: Source[];
  related?: string[];
  lastReviewed?: string;
  /** "How they came back": five concrete moves, each restating facts from the chapters. */
  comeback?: Comeback;
  /** Position on the wall within its section (lower first). */
  order?: number;
  /** Wikipedia article whose lead photo is used as the portrait, if free-licensed. null = none. */
  wikipedia?: string | null;
}

export interface ComebackStep {
  title: string;
  body: string;
  sourceIds: string[];
}

export interface Comeback {
  pronoun: "he" | "she" | "they";
  title: string;
  intro: string;
  steps: ComebackStep[];
}

export interface Collection {
  slug: string;
  title: string;
  description: string;
  members: { slug: string; why: string }[];
}

export interface Situation {
  slug: string;
  label: string;
  intro: string;
  picks: { founder: string; chapter: string; why: string }[];
}
