/**
 * The walk between the founder wall and a story.
 *
 * Only one small fixed element moves, and only its transform and opacity change, so the
 * browser can run the whole thing on the GPU at full frame rate (the old version scaled and
 * blurred the entire wall, which repaints thousands of pixels every frame and stutters).
 *
 *   wall → story: the clicked portrait grows to fill the screen and fades into the dark doorway;
 *                 the story is already loaded behind it, and the doorway fades away.
 *   story → wall: the doorway darkens, the wall appears, and the doorway shrinks back into the
 *                 founder's portrait.
 */

export const EASE = "cubic-bezier(.2,.75,.2,1)";
export const ZOOM_MS = 420;
export const FADE_MS = 300;
const DARK = "radial-gradient(circle at 50% 45%, #2b2925 0%, #141311 70%)";
const BACK_KEY = "ftf-back";

type Box = { left: number; top: number; width: number; height: number };

/** Transform that makes a box at `r` cover the whole viewport, centred. */
function cover(r: Box): string {
  const s = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.02;
  const tx = (innerWidth - r.width * s) / 2 - r.left;
  const ty = (innerHeight - r.height * s) / 2 - r.top;
  return `translate(${tx}px, ${ty}px) scale(${s})`;
}

function door(r: Box): HTMLDivElement {
  document.querySelectorAll(".zoomdoor").forEach((d) => d.remove());
  const el = document.createElement("div");
  el.className = "zoomdoor";
  Object.assign(el.style, {
    position: "fixed",
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    zIndex: "90",
    pointerEvents: "none",
    overflow: "hidden",
    background: DARK,
    transformOrigin: "0 0",
    willChange: "transform, opacity",
    contain: "strict",
  });
  document.body.appendChild(el);
  return el;
}

/** Wall → story. Resolves when the screen is fully dark and it is time to show the story. */
export function zoomIn(frame: HTMLElement): Promise<void> {
  const r = frame.getBoundingClientRect();
  const el = door(r);
  const src = frame.querySelector("img");
  if (src) {
    const img = document.createElement("img");
    img.src = src.currentSrc || src.src; // already loaded, so no flash
    img.alt = "";
    Object.assign(img.style, { position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%", filter: "grayscale(1) contrast(1.08)" });
    el.appendChild(img);
    img.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: ZOOM_MS, easing: "ease-in", fill: "forwards" });
  }
  return el.animate([{ transform: "none" }, { transform: cover(r) }], { duration: ZOOM_MS, easing: EASE, fill: "forwards" }).finished.then(() => undefined);
}

/** Story → wall, first half: darken the screen. Resolves when it is dark. */
export function darken(): Promise<void> {
  const el = door({ left: 0, top: 0, width: innerWidth, height: innerHeight });
  return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out", fill: "forwards" }).finished.then(() => undefined);
}

/** Lift whatever doorway is covering the screen (the story has arrived). */
export function reveal(): void {
  const el = document.querySelector<HTMLElement>(".zoomdoor");
  if (!el) return;
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: "ease-out", fill: "forwards" }).finished.then(() => el.remove());
}

/** Story → wall, second half: the doorway shrinks back into the founder's portrait. */
export function shrinkInto(frame: HTMLElement): Promise<void> {
  document.querySelectorAll(".zoomdoor").forEach((d) => d.remove());
  const r = frame.getBoundingClientRect();
  const el = door(r);
  return el
    .animate(
      [
        { transform: cover(r), opacity: 1 },
        { opacity: 1, offset: 0.55 },
        { transform: "none", opacity: 0 },
      ],
      { duration: ZOOM_MS + 60, easing: EASE, fill: "forwards" },
    )
    .finished.then(() => el.remove());
}

/** Remember which founder we came back from, for a few seconds. */
export function rememberBack(slug: string): void {
  try {
    sessionStorage.setItem(BACK_KEY, JSON.stringify({ slug, at: Date.now() }));
  } catch {
    /* storage unavailable: the wall simply appears */
  }
}

export function takeBack(): string | null {
  try {
    const raw = sessionStorage.getItem(BACK_KEY);
    sessionStorage.removeItem(BACK_KEY);
    if (!raw) return null;
    const { slug, at } = JSON.parse(raw) as { slug: string; at: number };
    return Date.now() - at < 15000 ? slug : null;
  } catch {
    return null;
  }
}

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
