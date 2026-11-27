/**
 * "Find your founder" quiz. Three questions; every answer adds weight to one or more
 * Explore situations and, optionally, to founders whose failure types or lesson tags
 * contain one of its keywords. The top three chapters (one per founder) are suggested.
 * Suggestions only ever come from the hand-written Explore picks in index.ts.
 */
export interface QuizOption {
  id: string;
  label: string;
  situations?: Record<string, number>;
  keywords?: string[];
}
export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
}

export const quiz: QuizQuestion[] = [
  {
    id: "stage",
    prompt: "Where are you right now?",
    options: [
      { id: "idea", label: "Thinking about starting, or starting again", situations: { "afraid-to-start-again": 2 }, keywords: ["late start", "starting late", "second attempt", "failed first"] },
      { id: "early", label: "Early days: still proving the idea", situations: { "product-not-working": 1, "investors-rejecting": 1 } },
      { id: "running", label: "Running a business that's struggling", situations: { "running-out-of-money": 1, "startup-failing": 1 } },
      { id: "lost", label: "I just lost something: a job, a company, a partner", situations: { "cofounder-left": 2 }, keywords: ["fired", "dropped", "partnership"] },
    ],
  },
  {
    id: "pain",
    prompt: "What's hardest at the moment?",
    options: [
      { id: "money", label: "Money is running out", situations: { "running-out-of-money": 3 }, keywords: ["cash", "debt", "no capital"] },
      { id: "no", label: "Everyone keeps saying no", situations: { "investors-rejecting": 3 }, keywords: ["rejection", "rejected"] },
      { id: "product", label: "The product isn't working", situations: { "product-not-working": 3 }, keywords: ["product", "prototype"] },
      { id: "market", label: "The market changed under me", situations: { "startup-failing": 3 }, keywords: ["obsolete", "market", "boycott", "shock"] },
      { id: "people", label: "I was pushed out, or a partner left", situations: { "cofounder-left": 3 }, keywords: ["fired", "ousted", "partner"] },
      { id: "mistake", label: "I made a bad call", situations: { "terrible-decision": 3 }, keywords: ["arrest", "over-expansion", "mistake"] },
      { id: "tired", label: "I'm exhausted and thinking of quitting", situations: { "feel-like-giving-up": 3 }, keywords: ["burnout", "persistence", "resilience"] },
    ],
  },
  {
    id: "need",
    prompt: "What do you want from a story?",
    options: [
      { id: "money", label: "Ways to find money or buy time", keywords: ["bootstrap", "funded", "financing", "raising", "upfront", "buying time"] },
      { id: "pivot", label: "How to change direction", keywords: ["pivot", "side project", "value chain", "real product"] },
      { id: "keep", label: "How to keep going", keywords: ["persistence", "resilience", "rejection", "late"] },
      { id: "people", label: "How to win people back", keywords: ["trust", "goodwill", "team", "co-founder", "operator", "partner"] },
    ],
  },
];

export interface QuizCandidate {
  founder: string;
  name: string;
  chapter: string;
  headline: string;
  why: string;
  situation: string;
  tags: string; // failure types + lesson tags, lower case
}

export type QuizAnswers = Record<string, string>;

/** Score every Explore pick against the answers and return the best chapter per founder, top three. */
export function rankQuiz(candidates: QuizCandidate[], answers: QuizAnswers, n = 3): QuizCandidate[] {
  const chosen = quiz.map((q) => q.options.find((o) => o.id === answers[q.id])).filter((o): o is QuizOption => !!o);
  const scored = candidates.map((c, i) => {
    let score = 0;
    for (const o of chosen) {
      score += o.situations?.[c.situation] ?? 0;
      const hits = (o.keywords ?? []).filter((k) => c.tags.includes(k)).length;
      score += Math.min(hits, 2) * 0.75;
    }
    return { c, score, i };
  });
  scored.sort((a, b) => b.score - a.score || a.i - b.i);
  const out: QuizCandidate[] = [];
  const seen = new Set<string>();
  for (const s of scored) {
    if (seen.has(s.c.founder)) continue;
    seen.add(s.c.founder);
    out.push(s.c);
    if (out.length === n) break;
  }
  return out;
}
