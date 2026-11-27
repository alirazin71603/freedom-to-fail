import type { Metadata, Viewport } from "next";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "@fontsource-variable/inter";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";
import "@fontsource/anton/400.css";
import "./globals.css";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import "./wall.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Freedom to Fail: real founders, real failures, real comebacks",
    template: "%s · Freedom to Fail",
  },
  description:
    "Long-form case studies of well-known founders: what went wrong, what they did next, and exactly how they came back. Researched and sourced.",
  openGraph: { title: "Freedom to Fail", description: "Real founders. Real failures. Real comebacks.", type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f0f" },
  ],
};

// Applies saved theme and text size before first paint (no flash), and marks JS as available
// so scroll-reveal styles only apply when they can be undone.
const prefsScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var p=JSON.parse(localStorage.getItem('ftf-j')||'{}');d.dataset.theme=p.theme||'light';d.dataset.fz=p.fz||2}catch(e){d.dataset.theme='light';d.dataset.fz=2}try{if(sessionStorage.getItem('ftf-enter')){d.classList.add('entering');sessionStorage.removeItem('ftf-enter')}}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-fz="2" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prefsScript }} />
      </head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        {children}
      <SiteAnalytics />
      </body>
    </html>
  );
}
