import type { Metadata } from "next";
import { publishedFounders, situations } from "@/content";
import { Footer } from "@/components/Footer";
import { Quiz } from "@/components/Quiz";
import { TopBar } from "@/components/TopBar";
import type { QuizCandidate } from "@/content/quiz";
import { shortName } from "@/lib/journal";

export const metadata: Metadata = {
  title: "Find your founder",
  description: "Three questions, three chapters: founders who faced something like what you're facing.",
};

function candidates(): QuizCandidate[] {
  return situations.flatMap((s) =>
    s.picks.flatMap((p) => {
      const f = publishedFounders.find((x) => x.slug === p.founder);
      const c = f?.chapters?.find((x) => x.slug === p.chapter);
      if (!f || !c) return [];
      return [{ founder: f.slug, name: shortName(f), chapter: c.slug, headline: c.headline, why: p.why, situation: s.slug, tags: [...f.failureTypes, ...f.lessonTags].join(" | ").toLowerCase() }];
    }),
  );
}

export default function QuizPage() {
  return (
    <>
      <TopBar />
      <main id="main" className="page">
        <div className="col">
          <p className="lab">Find your founder</p>
          <h1>Three questions. Three chapters to read first.</h1>
          <p className="lede">Tell us roughly where you are. We&apos;ll point you to founders who faced something similar, and the exact chapter where it happened.</p>
          <Quiz candidates={candidates()} />
          <p className="quiz-more">
            Prefer to browse? <a href="/explore">See every situation</a> or <a href="/#all">walk the full wall</a>.
          </p>
        </div>
        <Footer label="Find your founder" />
      </main>
    </>
  );
}
