import Image from "next/image";
import type { Founder } from "@/content/types";
import { type ChapterPhoto, type Credit, portraitPhoto, seeded } from "@/lib/journal";

/** "Photo: Name, CC BY-SA 3.0, via Wikimedia Commons" with links. */
export function CreditLine({ c }: { c: Credit }) {
  return (
    <span className="credit">
      Photo: {c.author ? `${c.author}, ` : ""}
      {c.licenseUrl ? (
        <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer">
          {c.license}
        </a>
      ) : (
        c.license
      )}
      {", via "}
      <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer">
        Wikimedia Commons
      </a>
    </span>
  );
}

function Initials({ f }: { f: Pick<Founder, "slug" | "initials" | "portrait"> }) {
  const id = `sk-${f.slug}`;
  const a = Math.round(28 + seeded(f.slug, 1) * 34);
  const a2 = a + 70 + Math.round(seeded(f.slug, 2) * 30);
  const sx = 30 + seeded(f.slug, 4) * 40;
  return (
    <div className="sk">
      <svg viewBox="0 0 400 500" role="img" aria-label={f.portrait.alt}>
        <defs>
          <pattern id={`${id}a`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform={`rotate(${a})`}>
            <line x1="0" y1="0" x2="0" y2="7" stroke="#2a2723" strokeWidth="1.2" />
          </pattern>
          <pattern id={`${id}b`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform={`rotate(${a2})`}>
            <line x1="0" y1="0" x2="0" y2="9" stroke="#2a2723" strokeWidth="1" />
          </pattern>
          <radialGradient id={`${id}g`} cx={`${sx}%`} cy="38%" r="70%">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".55" stopColor="#fff" stopOpacity=".5" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}h`} cx={`${100 - sx}%`} cy="70%" r="45%">
            <stop offset="0" stopColor="#fff" stopOpacity=".9" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id={`${id}m`}>
            <rect width="400" height="500" fill={`url(#${id}g)`} />
          </mask>
          <mask id={`${id}n`}>
            <rect width="400" height="500" fill={`url(#${id}h)`} />
          </mask>
        </defs>
        <rect x="20" y="20" width="360" height="460" fill={`url(#${id}a)`} mask={`url(#${id}m)`} opacity=".36" />
        <rect x="20" y="20" width="360" height="460" fill={`url(#${id}b)`} mask={`url(#${id}n)`} opacity=".28" />
        <text x="200" y="285" textAnchor="middle" fontFamily="Anton,Impact,sans-serif" fontSize="150" fill="#2a2723">
          {f.initials}
        </text>
      </svg>
    </div>
  );
}

/** Portrait frame: free-licensed photo (black and white) or the initials portrait. */
export function Portrait({ f, sizes, priority, children }: { f: Founder; sizes: string; priority?: boolean; children?: React.ReactNode }) {
  const photo = portraitPhoto(f.slug);
  return (
    <div className="frame">
      {photo ? (
        <div className="sk">
          <Image src={photo.src} alt={`Photograph of ${f.name}`} fill sizes={sizes} priority={priority} unoptimized={!!photo.remote} className="sk-photo" />
        </div>
      ) : (
        <Initials f={f} />
      )}
      {children}
    </div>
  );
}

/** An iconic photo set beside the chapter text, with its caption and credit. */
export function Photo({ p, side }: { p: ChapterPhoto; side: "r" | "l" }) {
  const tall = p.height > p.width * 1.05;
  return (
    <figure className={`photo ${side} ${tall ? "tall" : ""} rv`}>
      <Image src={p.src} alt={p.alt} width={p.width} height={p.height} unoptimized={!!p.remote} sizes="(min-width: 1180px) 360px, (min-width: 601px) 46vw, 92vw" />
      <figcaption>
        {p.caption} <CreditLine c={p} />
      </figcaption>
    </figure>
  );
}
