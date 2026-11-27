"use client";

import { useEffect } from "react";

/**
 * Leaving a story for the founder wall: the page steps back into the dark,
 * and the wall then zooms out from this founder's portrait (handled by WallMotion).
 */
export function LeaveRoom({ slug }: { slug: string }) {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href="/"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      try {
        sessionStorage.setItem("ftf-back", slug);
        sessionStorage.setItem("ftf-enter", "1");
      } catch {
        return;
      }
      if (reduce) return;
      e.preventDefault();
      const main = document.getElementById("main");
      const door = document.createElement("div");
      door.className = "doorway";
      door.style.opacity = "0";
      document.body.appendChild(door);
      document.body.style.pointerEvents = "none";
      if (main) {
        main.style.transformOrigin = `50% ${scrollY + innerHeight * 0.4}px`;
        main.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(.86)", opacity: 0.4 }], { duration: 600, easing: "cubic-bezier(.55,0,.35,1)", fill: "forwards" });
      }
      // A full page load on purpose: the wall page reads the stored slug and plays its zoom-out.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      door.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: "forwards" }).finished.then(() => location.assign("/"));
    };
    document.addEventListener("click", onClick);
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      document.querySelectorAll(".doorway").forEach((d) => d.remove());
      document.getElementById("main")?.getAnimations().forEach((x) => x.cancel());
      document.body.style.pointerEvents = "";
    };
    addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick);
      removeEventListener("pageshow", onShow);
    };
  }, [slug]);
  return null;
}
