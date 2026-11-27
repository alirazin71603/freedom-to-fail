import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";

/**
 * Page views and events. Vercel Analytics loads only in builds made on Vercel (its script is served there)
 * and starts collecting once Web Analytics is enabled in the Vercel dashboard. Plausible is optional.
 */
export function SiteAnalytics() {
  const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  return (
    <>
      {process.env.VERCEL && <Analytics />}
      {plausible && (
        <>
          <Script defer data-domain={plausible} src={process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || "https://plausible.io/js/script.js"} strategy="afterInteractive" />
          <Script id="plausible-queue" strategy="afterInteractive">
            {"window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };"}
          </Script>
        </>
      )}
    </>
  );
}
