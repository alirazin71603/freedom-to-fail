import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishedFounders } from "@/content";
import type { ClaimStatus, Founder, Section } from "@/content/types";
import { Footer } from "@/components/Footer";
import { CreditLine, Photo, Portrait } from "@/components/Pictures";
import { Comments } from "@/components/Comments";
import { Newsletter } from "@/components/Newsletter";
import { LeaveRoom } from "@/components/LeaveRoom";
import { Reveal } from "@/components/Reveal";
import { TopBar } from "@/components/TopBar";
import { chapterPhoto, citeNumbers, minutes, portraitPhoto, seeded, shortName, storyChapters, titleCase } from "@/lib/journal";

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedFounders.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const f = publishedFounders.find((x) => x.slug === slug);
  return f ? { title: shortName(f), description: f.summary ?? f.descriptor } : {};
}

/** Every claim group carries a visible label; see the About page for what each one means. */
const TAG: Record<ClaimStatus, string> = {
  verified: "Documented",
  reported: "Reported",
  recollection: "In the founder's own words",
  interpretation: "Our analysis",
  disputed: "Disputed",
};
const NOTE_COLORS = ["", "b", "w"];

function Cite({ f, ids }: { f: Founder; ids?: string[] }) {
  const n = citeNumbers(f, ids);
  if (!n.length) return null;
  return (
    <a className="cite" href="#sources" aria-label={`Sources ${n.join(", ")}`}>
      {n.join(",")}
    </a>
  );
}

function SectionBlock({ f, s, dropCap }: { f: Founder; s: Section; dropCap: boolean }) {
  const tag = s.status ? TAG[s.status] : undefined;
  return (
    <>
      {s.heading && <h3 className="rv">{s.heading}</h3>}
      {tag && (
        <span className={`tag rv t-${s.status}`} title="How certain this is">
          {tag}
        </span>
      )}
      {s.paragraphs.map((p, k) => (
        <p key={k} className={`rv${dropCap && k === 0 ? " first" : ""}`}>
          {p}
          {k === s.paragraphs.length - 1 && <Cite f={f} ids={s.sourceIds} />}
        </p>
      ))}
    </>
  );
}

export default async function FounderPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = publishedFounders.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const f = publishedFounders[index];
  const chapters = storyChapters(f);
  const cb = f.comeback;
  const next = publishedFounders[(index + 1) % publishedFounders.length];
  const portrait = portraitPhoto(f.slug);
  let photoCount = 0;

  return (
    <>
      <TopBar progress />
      <main id="main">
        <header className="ahead col">
          <p className="lab rv">Case study · {f.industry}</p>
          <h1 className="rv">{shortName(f)}</h1>
          {f.summary && <p className="dek rv">{f.summary}</p>}
          <div className="byline rv">
            <span>{f.role}</span>
            <span>{minutes(f)} min read</span>
            {f.lastReviewed && <span>Reviewed {f.lastReviewed}</span>}
          </div>
        </header>

        <figure className="aport">
          <Portrait f={f} sizes="320px" priority />
          <figcaption>
            {f.name}
            {f.lifespan ? `, ${f.lifespan}` : ""}
            {portrait && <CreditLine c={portrait} />}
          </figcaption>
        </figure>

        <nav className="notes rv" aria-label="Chapters">
          {chapters.map((c, i) => (
            <a key={c.slug} className={`note ${NOTE_COLORS[i % 3]}`} href={`#ch-${c.slug}`} style={{ ["--r" as string]: `${(seeded(c.slug, i) - 0.5) * 6}deg` }}>
              <small>Chapter {i + 1}</small>
              <b>{titleCase(c.title)}</b>
            </a>
          ))}
          {cb && (
            <a className="note r" href="#comeback" style={{ ["--r" as string]: "2deg" }}>
              <small>The answer</small>
              <b>{cb.title}</b>
            </a>
          )}
        </nav>
        <p className="notes-hint">Each note opens a chapter. Or just keep reading.</p>

        {chapters.map((c, ci) => {
          const [first, ...rest] = c.sections;
          const photo = chapterPhoto(c);
          const side = photo ? (photoCount++ % 2 === 0 ? "r" : "l") : "r";
          const chosen = c.decision?.options.find((o) => o.chosen);
          const pron = cb?.pronoun === "she" ? "She" : cb?.pronoun === "they" ? "They" : "He";
          return (
            <div key={c.slug}>
              {ci > 0 && (
                <p className="orn" aria-hidden="true">
                  ◆ ◆ ◆
                </p>
              )}
              <section className="chap col" id={`ch-${c.slug}`}>
                <p className="lab rv">
                  <b>Chapter {ci + 1}</b> · {titleCase(c.title)}
                  {c.years ? ` · ${c.years}` : ""}
                </p>
                <h2 className="rv">{c.headline}</h2>
                <div className="prose">
                  {photo && <Photo p={photo} side={side} />}
                  {first && <SectionBlock f={f} s={first} dropCap={ci === 0} />}
                  {c.quote && (
                    <figure className="pull rv">
                      <blockquote>“{c.quote.text}”</blockquote>
                      <figcaption>
                        {c.quote.speaker}, {c.quote.context} <Cite f={f} ids={[c.quote.sourceId]} />
                      </figcaption>
                    </figure>
                  )}
                  {rest.map((s, k) => (
                    <SectionBlock key={k} f={f} s={s} dropCap={false} />
                  ))}
                  {c.breakdown && (
                    <aside className="aside rv">
                      <strong>What went wrong.</strong> {c.breakdown.challenge} {c.breakdown.consequence}
                      <p>
                        <strong>What came next.</strong> {c.breakdown.response}
                      </p>
                    </aside>
                  )}
                  {c.decision && (
                    <aside className="aside rv">
                      <strong>The choice.</strong> {c.decision.question}
                      {chosen ? ` ${pron} chose: ${chosen.label.toLowerCase()}.` : ""}
                      <p>
                        <strong>The outcome.</strong> {c.decision.outcome}
                      </p>
                    </aside>
                  )}
                  {(c.callouts ?? []).map((x, k) => (
                    <aside key={k} className={`aside rv${x.tone === "disputed" ? " warn" : ""}`}>
                      <strong>
                        {x.tone === "disputed" ? "A story we could not verify: " : ""}
                        {/[.?!]$/.test(x.title) ? x.title : `${x.title}.`}
                      </strong>
                      <p>{x.body}</p>
                    </aside>
                  ))}
                  {c.facts && (
                    <p className="glance rv">
                      {c.facts.map((x, k) => (
                        <span key={k}>
                          {k > 0 && "  ·  "}
                          <b>{x.label}:</b> {x.value}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              </section>
            </div>
          );
        })}

        {cb && (
          <section className="comeback" id="comeback">
            <div className="col">
              <p className="lab rv">The comeback, step by step</p>
              <h2 className="rv">{cb.title}</h2>
              <p className="intro rv">{cb.intro}</p>
              <ol className="steps">
                {cb.steps.map((s) => (
                  <li key={s.title} className="rv">
                    <h3>{s.title}</h3>
                    <p>
                      {s.body}
                      <Cite f={f} ids={s.sourceIds} />
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {f.lessons && f.lessons.length > 0 && (
          <section className="col" style={{ paddingTop: 80 }} id="lessons">
            <p className="lab rv">The case study</p>
            <h2 className="sec-h rv">What made it work, and what to take from it</h2>
            <ol className="lessons">
              {f.lessons.map((l) => (
                <li key={l.title} className="rv">
                  <h3>{l.title}</h3>
                  <p>{l.body}</p>
                  <p className="try">
                    <b>Try this:</b> {l.practice}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="col" style={{ paddingTop: 60 }} id="sources">
          <p className="lab">Sources</p>
          {f.researchNotes && f.researchNotes.length > 0 && <p className="notes-small">{f.researchNotes.join(" ")}</p>}
          <ol className="sources">
            {(f.sources ?? []).map((s) => {
              const by = [s.author, s.publisher, s.year].filter(Boolean).join(", ");
              return (
                <li key={s.id}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.title}
                    </a>
                  ) : (
                    <i>{s.title}</i>
                  )}
                  {by ? `, ${by}` : ""}
                  {s.note && <span className="nt">{s.note}</span>}
                </li>
              );
            })}
          </ol>
          <p className="notes-small">Photos come from Wikimedia Commons under the free licence named beside each one.</p>
          <p className="notes-small">
            Spot an error? <a href={`/contact?topic=correction&founder=${f.slug}`}>Send a correction</a>.
          </p>
        </section>

        <div className="col">
          <Newsletter where={f.slug} />
        </div>
        <Comments title={f.name} />

        <div className="col">
          <a className="nextcase" href={`/founders/${next.slug}`}>
            <span className="lab">Next case study</span>
            <b>{shortName(next)} →</b>
            <span className="d">{next.descriptor}</span>
          </a>
          <p className="back">
            <a href="/">← Back to the founder wall</a>
          </p>
        </div>
        <Footer label={shortName(f)} />
      </main>
      <Reveal />
      <LeaveRoom slug={f.slug} />
    </>
  );
}
