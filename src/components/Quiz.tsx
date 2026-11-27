"use client";

import { useEffect, useRef, useState } from "react";
import { quiz, rankQuiz, type QuizAnswers, type QuizCandidate } from "@/content/quiz";
import { track } from "@/lib/track";

/** One question at a time; results link straight to the matching chapter. Answers stay in the URL hash so a result can be shared. */
export function Quiz({ candidates }: { candidates: QuizCandidate[] }) {
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [step, setStep] = useState(0);
  const head = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  // restore a shared result: #stage=early&pain=money&need=keep (on load, and if the link changes)
  useEffect(() => {
    const read = () => {
      const h = new URLSearchParams(location.hash.slice(1));
      const a: QuizAnswers = {};
      for (const q of quiz) {
        const v = h.get(q.id);
        if (v && q.options.some((o) => o.id === v)) a[q.id] = v;
      }
      if (Object.keys(a).length === quiz.length) {
        setAnswers(a);
        setStep(quiz.length);
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  // move focus to the new question or the results, for keyboard and screen-reader users
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    head.current?.focus();
  }, [step]);

  const done = step >= quiz.length;

  function choose(qid: string, oid: string) {
    const next = { ...answers, [qid]: oid };
    setAnswers(next);
    if (step + 1 >= quiz.length) {
      history.replaceState(null, "", "#" + new URLSearchParams(next).toString());
      const top = rankQuiz(candidates, next, 1)[0];
      track("quiz_complete", { answers: quiz.map((q) => next[q.id]).join("/"), top: top ? `${top.founder}#${top.chapter}` : "none" });
    }
    setStep(step + 1);
  }

  function restart() {
    setAnswers({});
    setStep(0);
    history.replaceState(null, "", location.pathname);
  }

  if (done) {
    const picks = rankQuiz(candidates, answers);
    return (
      <section className="quiz" aria-live="polite">
        <h2 ref={head} tabIndex={-1}>
          Start with these
        </h2>
        <ol className="quiz-res">
          {picks.map((p, i) => (
            <li key={p.founder} style={{ animationDelay: `${i * 90}ms` }}>
              <a href={`/founders/${p.founder}#ch-${p.chapter}`}>
                <span className="who">{p.name}</span>
                <span className="what">{p.headline} →</span>
              </a>
              <p>{p.why}</p>
            </li>
          ))}
        </ol>
        <p className="quiz-note">These stories don&apos;t promise it will work out. They show how other people responded.</p>
        <button type="button" className="quiz-again" onClick={restart}>
          Start over
        </button>
      </section>
    );
  }

  const q = quiz[step];
  return (
    <section className="quiz">
      <p className="quiz-step">
        Question {step + 1} of {quiz.length}
      </p>
      <div className="quiz-bar" aria-hidden="true">
        <span style={{ width: `${(step / quiz.length) * 100}%` }} />
      </div>
      <h2 ref={head} tabIndex={-1} key={q.id}>
        {q.prompt}
      </h2>
      <ul className="quiz-opts" key={q.id + "-o"}>
        {q.options.map((o) => (
          <li key={o.id}>
            <button type="button" aria-pressed={answers[q.id] === o.id} onClick={() => choose(q.id, o.id)}>
              {o.label}
            </button>
          </li>
        ))}
      </ul>
      {step > 0 && (
        <button type="button" className="quiz-back" onClick={() => setStep(step - 1)}>
          ← Back
        </button>
      )}
    </section>
  );
}
