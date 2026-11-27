"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/track";

export type WallSearchEntry = {
  slug: string;
  name: string;
  role: string;
  hay: string;
  chapters: { slug: string; number: string; headline: string; hay: string }[];
};

/** "Search the wall": founder, company, failure or lesson. The index loads the first time someone types or focuses the box. */
export function WallSearch() {
  const [q, setQ] = useState("");
  const [index, setIndex] = useState<WallSearchEntry[]>([]);
  const [want, setWant] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!want || index.length) return;
    let live = true;
    fetch("/search-index.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: WallSearchEntry[]) => live && setIndex(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [want, index.length]);
  const list = useRef<HTMLUListElement>(null);
  const terms = useMemo(() => q.toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const full = useMemo(() => index.map((x) => x.hay + " " + x.chapters.map((c) => c.hay).join(" ")), [index]);
  const hits = useMemo(() => (terms.length ? index.filter((_, i) => terms.every((t) => full[i].includes(t))) : []), [index, full, terms]);
  // record what people look for (after they pause typing), so the wall can grow toward it
  useEffect(() => {
    const term = q.trim().toLowerCase();
    if (term.length < 3 || !index.length) return;
    const id = setTimeout(() => track("wall_search", { q: term.slice(0, 40), found: hits.length }), 1200);
    return () => clearTimeout(id);
  }, [q, index.length, hits.length]);

  return (
    <>
      <label htmlFor="q" className="hand" style={{ display: "block", fontSize: "1.85rem", fontWeight: 700, lineHeight: 1.15 }}>
        Search the wall
      </label>
      <input
        id="q"
        className="search"
        type="search"
        placeholder="Founder, company, failure or lesson"
        autoComplete="off"
        value={q}
        onFocus={() => setWant(true)}
        onChange={(e) => {
          setWant(true);
          setQ(e.target.value);
          requestAnimationFrame(() => {
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            Array.from(list.current?.children ?? []).forEach((li, i) =>
              li.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 300, delay: i * 50, easing: "ease-out", fill: "backwards" }),
            );
          });
        }}
      />
      <p aria-live="polite" style={{ margin: "10px 0 0", fontSize: 14, color: "#4a463f" }}>
        {!terms.length ? "Try: bankruptcy, Pixar, rejection, franchising" : failed ? "Search couldn't load. Try again in a moment." : !index.length ? "Searching…" : hits.length ? `${hits.length} ${hits.length === 1 ? "founder" : "founders"}` : "Nothing on the wall matches that yet."}
      </p>
      <ul className="results" ref={list}>
        {hits.map((f) => (
          <li key={f.slug}>
            <a href={`/founders/${f.slug}`}>
              <b>{f.name}</b>, {f.role}
            </a>
            {f.chapters
              .filter((c) => terms.every((t) => c.hay.includes(t)))
              .slice(0, 2)
              .map((c) => (
                <a key={c.slug} href={`/founders/${f.slug}#ch-${c.slug}`} style={{ marginTop: 4, fontSize: 14 }}>
                  ↳ {c.number} · {c.headline}
                </a>
              ))}
          </li>
        ))}
      </ul>
    </>
  );
}
