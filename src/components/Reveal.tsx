"use client";

import { useEffect } from "react";

/**
 * Fades paragraphs in as they scroll into view. Content is fully visible without JavaScript:
 * the hidden starting state only applies once <html> has the "js" class (set in the layout).
 * Jumping to a chapter (sticky note, citation, or a link with #anchor) reveals it at once.
 */
export function Reveal() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>(".rv:not(.in)"));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((n) => n.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    items.forEach((n) => io.observe(n));

    const showTarget = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const el = id && document.getElementById(id);
      if (el) el.querySelectorAll(".rv").forEach((n) => n.classList.add("in"));
    };
    showTarget();
    addEventListener("hashchange", showTarget);
    return () => {
      io.disconnect();
      removeEventListener("hashchange", showTarget);
    };
  }, []);
  return null;
}
