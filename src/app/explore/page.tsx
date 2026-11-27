import type { Metadata } from "next";
import { publishedFounders, situations } from "@/content";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { TopBar } from "@/components/TopBar";
import { shortName } from "@/lib/journal";

export const metadata: Metadata = { title: "Explore", description: "Find a founder's chapter that matches what you are going through." };

export default function ExplorePage() {
  return (
    <>
      <TopBar />
      <main id="main" className="page">
        <div className="col">
          <p className="lab rv">Explore</p>
          <h1 className="rv">What are you going through right now?</h1>
          <p className="lede rv">
            Each suggestion points to a chapter with a real, documented similarity. These stories don&apos;t promise it will work out. They show how other people responded.
          </p>
          <p className="rv">
            <a href="/quiz">Not sure? Answer three questions →</a>
          </p>
          {situations.map((s) => (
            <section className="sit rv" id={s.slug} key={s.slug}>
              <h2>{s.label}</h2>
              <p className="intro">{s.intro}</p>
              <ul>
                {s.picks.map((p) => {
                  const f = publishedFounders.find((x) => x.slug === p.founder);
                  const c = f?.chapters?.find((x) => x.slug === p.chapter);
                  if (!f || !c) return null;
                  return (
                    <li key={p.founder + p.chapter}>
                      <a href={`/founders/${f.slug}#ch-${c.slug}`}>
                        {shortName(f)}: {c.headline} →
                      </a>
                      <br />
                      <span>{p.why}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        <Footer label="Explore" />
      </main>
      <Reveal />
    </>
  );
}
