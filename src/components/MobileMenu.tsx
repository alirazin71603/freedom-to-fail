"use client";

import { useEffect, useRef, useState } from "react";

const LINKS: [string, string][] = [
  ["/", "Founder wall"],
  ["/explore", "Explore"],
  ["/quiz", "Find your founder"],
  ["/about", "About"],
  ["/contact", "Contact"],
];

/** The menu on phones: a button that opens the site links. Closes on Escape, outside tap, or choosing a link. */
export function MobileMenu({ variant = "journal" }: { variant?: "journal" | "wall" }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    box.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className={`mmenu ${variant === "wall" ? "on-wall" : "journal"}`} ref={box}>
      <button ref={btn} type="button" className="mm-btn" aria-expanded={open} aria-controls="mm-panel" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
        <span aria-hidden="true" className={open ? "x" : ""}>
          <i />
          <i />
          <i />
        </span>
      </button>
      <nav id="mm-panel" className="mm-panel" hidden={!open} aria-label="Site menu">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}
