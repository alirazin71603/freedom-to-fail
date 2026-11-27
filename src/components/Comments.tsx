"use client";

import { useEffect, useRef, useState } from "react";

const CFG = {
  repo: process.env.NEXT_PUBLIC_GISCUS_REPO,
  repoId: process.env.NEXT_PUBLIC_GISCUS_REPO_ID,
  category: process.env.NEXT_PUBLIC_GISCUS_CATEGORY,
  categoryId: process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID,
};
const themeNow = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/**
 * Reader comments through Giscus (GitHub Discussions, no database). Loads only when scrolled near,
 * follows the site's light/dark theme, and renders nothing until the four NEXT_PUBLIC_GISCUS_* values are set.
 */
export function Comments({ title }: { title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const on = Boolean(CFG.repo && CFG.repoId && CFG.category && CFG.categoryId);

  useEffect(() => {
    if (!on || !box.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShow(true), io.disconnect()), { rootMargin: "400px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [on]);

  useEffect(() => {
    if (!show || !box.current) return;
    const s = document.createElement("script");
    s.src = "https://giscus.app/client.js";
    s.async = true;
    s.crossOrigin = "anonymous";
    const attrs: Record<string, string> = {
      "data-repo": CFG.repo!,
      "data-repo-id": CFG.repoId!,
      "data-category": CFG.category!,
      "data-category-id": CFG.categoryId!,
      "data-mapping": "pathname",
      "data-strict": "1",
      "data-reactions-enabled": "1",
      "data-emit-metadata": "0",
      "data-input-position": "top",
      "data-theme": themeNow(),
      "data-lang": "en",
      "data-loading": "lazy",
    };
    Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
    box.current.querySelector(".giscus-slot")?.appendChild(s);
    // keep the comments in step with the light/dark switch
    const mo = new MutationObserver(() => {
      const frame = document.querySelector<HTMLIFrameElement>("iframe.giscus-frame");
      frame?.contentWindow?.postMessage({ giscus: { setConfig: { theme: themeNow() } } }, "https://giscus.app");
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, [show]);

  if (!on) return null;
  return (
    <section className="col comments" id="comments" ref={box} aria-label={`Comments on ${title}`}>
      <p className="lab">Discussion</p>
      <h2 className="sec-h">What did you take from this story?</h2>
      <p className="notes-small">Comments use GitHub Discussions; you sign in with a GitHub account. Be kind, and link a source if you&apos;re correcting a fact.</p>
      <div className="giscus-slot" />
    </section>
  );
}
