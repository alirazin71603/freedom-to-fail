import { groupLabels, publishedFounders, situations, upcomingFounders } from "@/content";
import type { FounderGroup } from "@/content/types";
import type { Founder } from "@/content/types";
import { Portrait } from "@/components/Pictures";
import { WallMotion } from "@/components/WallMotion";
import { WallSearch } from "@/components/WallSearch";
import { MobileMenu } from "@/components/MobileMenu";
import { Newsletter } from "@/components/Newsletter";
import { shortName } from "@/lib/journal";

const Pin = ({ c }: { c: "red" | "blue" }) => <span className={`pin ${c === "blue" ? "blue" : ""}`} aria-hidden="true" />;
const Tape = ({ top }: { top?: number }) => <span className="tape" aria-hidden="true" style={top !== undefined ? { top } : undefined} />;

function Card({ f, size }: { f: Founder; size: string }) {
  return (
    <a className="plink" data-founder={f.slug} href={`/founders/${f.slug}`} aria-label={`${f.name}, ${f.role}. Read their case study.`}>
      <Portrait f={f} sizes="(min-width: 900px) 18vw, 45vw">
        <span className="cap" style={{ fontSize: size }}>
          {shortName(f)}
        </span>
        <span className="enter" aria-hidden="true">
          Read their story →
        </span>
      </Portrait>
    </a>
  );
}

export default function Home() {
  return (
    <div className="wall">
      <div className="lamp" />
      <div className="beam" />
      <header className="nav">
        <nav className="crumbs" aria-label="Site">
          <a href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logo" src="/logo-96.png" width={22} height={22} alt="" aria-hidden="true" />
            Freedom to Fail
          </a>
        </nav>
        <nav className="navlinks" aria-label="Primary">
          <a href="/">Founder wall</a>
          <a href="/explore">Explore</a>
          <a href="/quiz">Find your founder</a>
          <a href="/about">About</a>
          <a href="/contact">Contact</a>
        </nav>
        <MobileMenu variant="wall" />
      </header>

      <main id="main">
        <section className="hero">
          <p className="eyebrow rise">Freedom to Fail · The Founder Wall</p>
          <h1 className="name">
            <span className="rise">They all faced failure.</span>
            <span className="rise">They never stopped trying.</span>
            <span className="rise">They found a way forward.</span>
          </h1>
          <p className="sub rise">Explore the untold failures, difficult decisions, and comebacks behind the world&apos;s most successful founders.</p>
          <a className="lede-hint rise" href="#all">
            Walk the wall ↓
          </a>
        </section>

        {/* the wall: all founders, five sections of ten, hung symmetrically */}
        <section className="wrap full" id="all" aria-labelledby="all-h">
          <div className="legend">
            <div className="nw side">
              <Tape top={-12} />
              <div className="note white" style={{ ["--r" as string]: "-3deg" }}>
                <span className="hand">Click a portrait to walk into their story</span>
              </div>
            </div>
            <div className="mid">
              <p className="eyebrow">The founder wall · {publishedFounders.length} founders</p>
              <h2 className="name" id="all-h">
                Every one of them hit a wall first.
              </h2>
            </div>
            <div className="nw side">
              <Pin c="blue" />
              <div className="note blue" style={{ ["--r" as string]: "3deg" }}>
                <span className="hand">
                  {publishedFounders.length} founders, {Object.keys(groupLabels).length} sections of {Math.round(publishedFounders.length / Object.keys(groupLabels).length)}
                </span>
              </div>
            </div>
          </div>
          {(Object.keys(groupLabels) as FounderGroup[]).map((g) => {
            const list = publishedFounders.filter((f) => f.group === g);
            if (!list.length) return null;
            return (
              <div key={g} className="row">
                <h3 className="strip">
                  <span className="hand">{groupLabels[g]}</span>
                </h3>
                <ul className="board">
                  {list.map((f, i) => {
                    const col = i % 5;
                    return (
                      <li key={f.slug} className="pinup">
                        <svg className="str" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
                          <path d="M0 2 Q50 30 100 2" />
                        </svg>
                        <div className="tilt">
                          {col === 2 ? <Tape top={-12} /> : <Pin c={col === 1 || col === 3 ? "blue" : "red"} />}
                          <Card f={f} size="1.05rem" />
                          <p className="desc">{f.descriptor}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </section>

        <section className="wrap" style={{ marginTop: 90 }} aria-label="Discover">
          <div className="cards">
            <div className="paper">
              <Pin c="red" />
              <div className="note white" style={{ ["--r" as string]: "-.6deg" }}>
                <p className="hand" style={{ fontSize: "1.85rem", fontWeight: 700, margin: 0, lineHeight: 1.15 }}>
                  What are you going through right now?
                </p>
                <ul className="chips">
                  {situations.map((s) => (
                    <li key={s.slug}>
                      <a className="press" href={`/explore#${s.slug}`}>
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <a className="hand quiz-link" href="/quiz">
                  Not sure? Answer three questions →
                </a>
              </div>
            </div>
            <div className="paper">
              <Pin c="blue" />
              <div className="note" style={{ ["--r" as string]: ".8deg" }}>
                <WallSearch />
              </div>
            </div>
          </div>

          {upcomingFounders.length > 0 && (
            <div className="soon">
              <p className="eyebrow">Coming to the wall</p>
              <p>{upcomingFounders.map((s) => s.name).join(" · ")}</p>
            </div>
          )}

          <p className="quote">
            &ldquo;We all have the freedom to fail. We all deserve another chance.&rdquo;
            <small>Persistence matters. So do learning, timing and good decisions. None of these stories promise a guaranteed outcome.</small>
          </p>
          <div className="paper news-paper">
            <Tape top={-12} />
            <div className="note white" style={{ ["--r" as string]: "-.4deg", cursor: "default" }}>
              <Newsletter where="wall" tone="wall" />
            </div>
          </div>
        </section>
      </main>
      <footer className="foot">
        <b>FREEDOM TO FAIL</b> · Real founders. Real failures. Real comebacks.
      </footer>
      <WallMotion />
    </div>
  );
}
