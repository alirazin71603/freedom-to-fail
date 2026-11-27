"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { reducedMotion, shrinkInto, takeBack, zoomIn } from "@/lib/doorway";

const EASE = "cubic-bezier(.22,.8,.24,1)";

function stagger(root: Element, sel: string, kf: Keyframe[], base: number, step: number, dur = 600) {
  Array.from(root.querySelectorAll<HTMLElement>(sel))
    .filter((n) => n.offsetParent !== null || n.closest("svg"))
    .forEach((n, i) => n.animate(kf, { duration: dur, delay: base + i * step, fill: "backwards", easing: EASE }));
}

/**
 * The founder wall's motion:
 * - the spotlight comes on and the wall assembles (headline, pinned portraits, strings, notes);
 * - clicking a portrait walks you into it: the portrait fills the screen and turns into the dark
 *   doorway while the story (prefetched on hover or touch) loads behind it — see lib/doorway.ts;
 * - coming back from a story, the doorway shrinks back into that founder's portrait and rings it.
 * Content stays visible without JavaScript, and motion is skipped for reduced-motion users.
 */
export function WallMotion() {
  const router = useRouter();
  useEffect(() => {
    const wall = document.querySelector<HTMLElement>(".wall");
    if (!wall) return;
    const reduce = reducedMotion();
    const back = takeBack();

    const backCard = back ? Array.from(wall.querySelectorAll<HTMLElement>(`.plink[data-founder="${back}"]`)).find((x) => x.offsetParent) : undefined;

    if (!reduce) {
      if (backCard) {
        // step back out of the story: the doorway shrinks back into their portrait
        const r = backCard.getBoundingClientRect();
        scrollTo({ top: Math.max(0, scrollY + r.top - innerHeight / 2 + r.height / 2), behavior: "instant" });
        shrinkInto(backCard.querySelector<HTMLElement>(".frame") ?? backCard);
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

    // walk into a founder's story: start loading it as soon as the visitor shows intent
    const intent = (e: Event) => {
      const link = (e.target as Element).closest?.<HTMLAnchorElement>("a.plink");
      if (link) router.prefetch(link.pathname);
    };
    let going = false;
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>("a.plink");
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      if (going) return;
      going = true;
      const href = link.pathname;
      router.prefetch(href);
      if (reduce) return router.push(href);
      // if the story is slow to arrive, fall back to a normal page load
      const slow = setTimeout(() => location.assign(href), 6000);
      addEventListener("ftf-arrived", () => clearTimeout(slow), { once: true });
      zoomIn(link.querySelector<HTMLElement>(".frame") ?? link).then(() => router.push(href));
    };
    wall.addEventListener("pointerover", intent, { passive: true });
    wall.addEventListener("touchstart", intent, { passive: true });
    wall.addEventListener("focusin", intent);
    wall.addEventListener("click", onClick);

    // returning with the browser's back button can restore this page from cache mid-animation
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      document.querySelectorAll(".doorway, .zoomdoor").forEach((d) => d.remove());
      going = false;
    };
    addEventListener("pageshow", onShow);
    return () => {
      io?.disconnect();
      wall.removeEventListener("click", onClick);
      wall.removeEventListener("pointerover", intent);
      wall.removeEventListener("touchstart", intent);
      wall.removeEventListener("focusin", intent);
      removeEventListener("pageshow", onShow);
    };
  }, [router]);
  return null;
}
