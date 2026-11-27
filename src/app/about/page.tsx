import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { TopBar } from "@/components/TopBar";

export const metadata: Metadata = { title: "About", description: "How Freedom to Fail researches and writes its founder case studies." };

export default function AboutPage() {
  return (
    <>
      <TopBar />
      <main id="main" className="page">
        <div className="col">
          <p className="lab rv">About</p>
          <h1 className="rv">We all have the freedom to fail.</h1>
          <div className="prose" style={{ marginTop: 34 }}>
            <p className="rv first">
              Freedom to Fail publishes long-form case studies of founders who failed before they succeeded. Each one follows the same thread: what went wrong, how they responded, and the specific decisions that got them back.
            </p>
            <p className="rv">
              Failure is not something to romanticise, and persistence alone does not guarantee anything. Learning, timing and good decisions matter too, and not every comeback ends neatly. We say so when it doesn&apos;t.
            </p>
            <p className="rv">
              Every major claim is checked against a source and listed at the end of each article. When a story comes only from the founder&apos;s own telling, we mark it. When a popular story can&apos;t be verified, we say that too.
            </p>
            <p className="rv">
              Photos are historical or documentary images from Wikimedia Commons, used under the free licence credited beside each one. A caption says when a photo was taken later or is only illustrative.
            </p>
            <h2 className="rv" id="labels">What the labels mean</h2>
            <ul className="labels rv">
              <li><span className="tag t-verified">Documented</span> Backed by records or several independent, credible sources.</li>
              <li><span className="tag t-reported">Reported</span> From credible journalism or biography, not independently confirmed by us.</li>
              <li><span className="tag t-recollection">In the founder&apos;s own words</span> Their account, from a memoir, speech or interview.</li>
              <li><span className="tag t-interpretation">Our analysis</span> Our reading of the evidence, not a fact.</li>
              <li><span className="tag t-disputed">Disputed</span> Widely repeated, but unconfirmed or contradicted.</li>
            </ul>
            <p className="rv">
              Found something wrong? <a href="/contact?topic=correction">Send a correction</a>.
            </p>
          </div>
        </div>
        <Footer label="About" />
      </main>
      <Reveal />
    </>
  );
}
