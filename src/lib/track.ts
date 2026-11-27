"use client";

import { track as vercelTrack } from "@vercel/analytics";

type Props = Record<string, string | number | boolean>;
declare global {
  interface Window {
    plausible?: (event: string, opts?: { props?: Props }) => void;
  }
}

/**
 * One call, every analytics tool that is switched on:
 * - Vercel Web Analytics (custom events need a Pro plan; on Hobby they are ignored)
 * - Plausible, if NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set
 * Keep props to two keys or fewer so they fit Vercel Pro's limit. Never send personal data.
 */
export function track(event: string, props: Props = {}) {
  try {
    vercelTrack(event, props);
  } catch {}
  try {
    window.plausible?.(event, { props });
  } catch {}
}
