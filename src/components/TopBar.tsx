"use client";

import { MobileMenu } from "./MobileMenu";

import { useEffect, useRef, useState } from "react";

const KEY = "ftf-j";
type Prefs = { theme?: "light" | "dark"; fz?: number };

function readPrefs(): Prefs {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") as Prefs;
  } catch {
    return {};
  }
}
function savePrefs(p: Prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable: settings last for this visit only */
  }
}

/** Sticky top bar: brand, links, text size, light/dark, and a reading-progress line on articles. */
export function TopBar({ progress = false }: { progress?: boolean }) {
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLSpanElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // The inline script in <head> already applied saved prefs before paint; mirror them here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  useEffect(() => {
    if (!progress) return;
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.width = `${h > 0 ? Math.min(100, (scrollY / h) * 100) : 0}%`;
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [progress]);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [open]);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    setDark(next === "dark");
    savePrefs({ ...readPrefs(), theme: next });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      iconRef.current?.animate([{ rotate: "-90deg", opacity: 0 }, { rotate: "0deg", opacity: 1 }], { duration: 400, easing: "cubic-bezier(.22,.8,.24,1)" });
  };
  const size = (d: number) => {
    const root = document.documentElement;
    const fz = Math.max(1, Math.min(4, Number(root.dataset.fz || 2) + d));
    root.dataset.fz = String(fz);
    savePrefs({ ...readPrefs(), fz });
  };

  return (
    <header className="top">
      <div className="top-in">
        <a className="brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo" src="/logo-96.png" width={24} height={24} alt="" aria-hidden="true" />
          Freedom to Fail
        </a>
        <nav className="tnav" aria-label="Primary">
          <a href="/" className="hide-s">Founder wall</a>
          <a href="/explore" className="hide-s">Explore</a>
          <a href="/quiz" className="hide-s">Find your founder</a>
          <a href="/about" className="hide-s">About</a>
          <a href="/contact" className="hide-s">Contact</a>
          <button
            className="ib"
            aria-label="Text size"
            aria-expanded={open}
            aria-controls="sizes"
            onClick={(e) => {
              e.stopPropagation();
              setOpen((o) => !o);
            }}
          >
            Aa
          </button>
          <button className="ib" onClick={toggleTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
            <span ref={iconRef} className="ib-icon">
              {dark ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
                </svg>
              )}
            </span>
          </button>
          <MobileMenu />
        </nav>
      </div>
      <div className="sizes" id="sizes" hidden={!open} onClick={(e) => e.stopPropagation()}>
        <span>Text size</span>
        <button onClick={() => size(-1)} aria-label="Smaller text">A−</button>
        <button onClick={() => size(1)} aria-label="Larger text">A+</button>
      </div>
      {progress && <span className="prog" ref={bar} />}
    </header>
  );
}
