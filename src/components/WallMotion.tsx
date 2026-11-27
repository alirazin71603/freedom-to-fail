"use client";

import { useEffect } from "react";

const EASE = "cubic-bezier(.22,.8,.24,1)";
const DOOR = "radial-gradient(circle at 50% 45%, #2b2925 0%, #141311 70%)";

function stagger(root: Element, sel: string, kf: Keyframe[], base: number, step: number, dur = 600) {
  Array.from(root.querySelectorAll<HTMLElement>(sel))
    .filter((n) => n.offsetParent !== null || n.closest("svg"))
    .forEach((n, i) => n.animate(kf, { duration: dur, delay: base + i * step, fill: "backwards", easing: EASE }));
}

/**
 * The founder wall's motion:
 * - the spotlight comes on and the wall assembles (headline, pinned portraits, strings, notes);
 * - clicking a portrait walks you toward it: the wall rushes past and the doorway goes dark,
 *   then the story page lights up (see html.entering in wall.css);
 * - coming back from a story, the wall zooms out from that founder's portrait and rings it.
 * Content stays visible without JavaScript, and motion is skipped for reduced-motion users.
 */
export function WallMotion() {
  useEffect(() => {
    const wall = document.querySelector<HTMLElement>(".wall");
    if (!wall) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let back: string | null = null;
    try {
      back = sessionStorage.getItem("ftf-back");
      sessionStorage.removeItem("ftf-back");
    } catch {
      /* storage unavailable */
    }

    const backCard = back ? Array.from(wall.querySelectorAll<HTMLElement>(`.plink[data-founder="${back}"]`)).find((x) => x.offsetParent) : undefined;

    if (!reduce) {
      if (backCard) {
        // step back out of the story: the wall comes into view with their portrait in focus
        const r = backCard.getBoundingClientRect();
        scrollTo(0, Math.max(0, scrollY + r.top - innerHeight / 2 + r.height / 2));
        const vr = wall.getBoundingClientRect(), r2 = backCard.getBoundingClientRect();
        wall.style.transformOrigin = `${r2.left + r2.width / 2 - vr.left}px ${r2.top + r2.height / 2 - vr.top}px`;
        wall.animate([{ transform: "scale(2.2)", filter: "blur(3px)" }, { transform: "scale(1)", filter: "blur(0)" }], { duration: 950, easing: EASE });
      } else {
        // lights come on, then the wall assembles itself
        wall.querySelector(".beam")?.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { opacity: 0.2, offset: 0.3 }, { opacity: 1 }], { duration: 1100, delay: 100 });
        wall.querySelector(".lamp")?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.3, offset: 0.3 }, { opacity: 1 }], { duration: 1100, delay: 100 });
        stagger(wall, ".rise", [{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }], 120, 90, 700);
        stagger(wall, ".pop", [{ opacity: 0, scale: ".6", rotate: "-6deg" }, { opacity: 1, scale: "1.04", offset: 0.7 }, { opacity: 1, scale: "1", rotate: "0deg" }], 420, 75, 620);
        stagger(wall, ".fadein", [{ opacity: 0 }, { opacity: 1 }], 700, 60, 700);
        wall.querySelectorAll<SVGPathElement>("path.draw").forEach((p, i) => {
          p.style.strokeDasharray = "1 1";
          p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: 650 + i * 110, easing: "ease-in-out", fill: "backwards" });
        });
      }
    }
    wall.querySelectorAll<SVGPathElement>("path.draw").forEach((p) => (p.style.strokeDasharray = "1 1"));
    wall.classList.add("ready");

    // the full wall: each portrait is pinned up as it scrolls into view
    let io: IntersectionObserver | undefined;
    if (!reduce && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          let n = 0;
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            io?.unobserve(en.target);
            (en.target as HTMLElement).animate(
              [{ opacity: 0, transform: "translateY(22px) scale(.9) rotate(-3deg)" }, { opacity: 1, transform: "none" }],
              { duration: 560, delay: n++ * 70, easing: EASE, fill: "backwards" },
            );
          });
        },
        { rootMargin: "0px 0px -6% 0px" },
      );
      wall.querySelectorAll(".pinup").forEach((el) => io?.observe(el));
    }
    if (backCard) backCard.querySelector(".frame")?.classList.add("ring");

    // walk into a founder's story
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>("a.plink");
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || reduce) return;
      e.preventDefault();
      const href = link.href;
      const vr = wall.getBoundingClientRect(), r = link.getBoundingClientRect();
      wall.style.transformOrigin = `${r.left + r.width / 2 - vr.left}px ${r.top + r.height / 2 - vr.top}px`;
      const door = document.createElement("div");
      door.className = "doorway";
      door.style.opacity = "0";
      document.body.appendChild(door);
      document.body.style.pointerEvents = "none";
      wall.animate(
        [{ transform: "scale(1)", filter: "brightness(1)" }, { transform: "scale(1.15) translateY(4px)", offset: 0.35 }, { transform: "scale(3.4)", filter: "brightness(.55) blur(2px)" }],
        { duration: 950, easing: "cubic-bezier(.55,0,.35,1)", fill: "forwards" },
      );
      door
        .animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: 950, fill: "forwards" })
        .finished.then(() => {
          try {
            sessionStorage.setItem("ftf-enter", "1");
          } catch {
            /* the story page simply appears without the light-up */
          }
          location.assign(href);
        });
    };
    wall.addEventListener("click", onClick);

    // returning with the browser's back button can restore this page from cache mid-animation
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      document.querySelectorAll(".doorway").forEach((d) => d.remove());
      wall.getAnimations().forEach((a) => a.cancel());
      document.body.style.pointerEvents = "";
    };
    addEventListener("pageshow", onShow);
    return () => {
      io?.disconnect();
      wall.removeEventListener("click", onClick);
      removeEventListener("pageshow", onShow);
    };
  }, []);
  return null;
}
