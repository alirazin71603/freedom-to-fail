"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { darken, reducedMotion, rememberBack, reveal } from "@/lib/doorway";

/**
 * On a story page:
 * - arriving from the wall, lift the dark doorway the portrait zoomed into;
 * - leaving for the wall (any link to "/", or the browser's back button), remember this founder
 *   so the wall can shrink the doorway back into their portrait (see lib/doorway.ts).
 */
export function LeaveRoom({ slug }: { slug: string }) {
  const router = useRouter();
  useEffect(() => {
    reveal();
    dispatchEvent(new Event("ftf-arrived"));
    router.prefetch("/");
    const reduce = reducedMotion();
    let going = false;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href="/"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      if (going) return;
      going = true;
      rememberBack(slug);
      if (reduce) return router.push("/");
      darken().then(() => router.push("/", { scroll: false }));
    };
    document.addEventListener("click", onClick);
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      document.querySelectorAll(".doorway, .zoomdoor").forEach((d) => d.remove());
      going = false;
    };
    addEventListener("pageshow", onShow);
    return () => {
      // leaving by any route (including the browser's back button): the wall can ring this founder
      rememberBack(slug);
      document.removeEventListener("click", onClick);
      removeEventListener("pageshow", onShow);
    };
  }, [slug, router]);
  return null;
}
