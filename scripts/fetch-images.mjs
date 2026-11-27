#!/usr/bin/env node
/**
 * Automatic images: founder portraits + iconic chapter photos.
 *
 * Runs before every build (npm "prebuild"). Nothing to do by hand.
 *
 * Portraits  — each founder file (content/founders/*.json) names a Wikipedia article in "wikipedia".
 *              The article's lead image is used only if it is freely licensed.
 * Photos     — a chapter's "photo.file" names one Wikimedia Commons file.
 *
 * For every image it reads the licence and author from Wikimedia and keeps it only if the
 * licence is public domain, CC0, CC BY or CC BY-SA. Kept images are downloaded at 960px
 * (a Wikimedia standard thumbnail size; other sizes are refused with HTTP 429)
 * into public/portraits and public/photos, and their credits are written to
 * src/content/portraits.generated.json and src/content/photos.generated.json.
 *
 * It never fails the build. Anything it cannot fetch is left out (portraits fall back to
 * initials; chapters simply show no photo). Images already downloaded are reused, so a
 * build without network keeps them. Downloads are paced and retried when Wikimedia says
 * "too many requests". Between Vercel builds, images are kept in .next/cache/ftf-images
 * (Vercel restores that folder), so each build only downloads what is new.
 * FTF_SKIP_IMAGES=1 skips fetching.
 */
import { mkdir, readFile, writeFile, access, readdir, copyFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const P = (p) => path.join(ROOT, p);
const API = "https://en.wikipedia.org/w/api.php";
const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
// Wikimedia asks automated clients for a descriptive User-Agent with a way to reach the operator.
const UA = `FreedomToFail/1.1 (${SITE || "founder case-study site"}; image credits shown on every page)`;
const ALLOWED = /^(public domain|pd\b|cc0|cc[ -]by(?:[ -]sa)?\b)/i;
const WIDTH = 960; // must be a Wikimedia standard thumbnail size
const CACHE = ".next/cache/ftf-images";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let PAUSE = 400; // ms between image downloads; run({ pause }) changes it (tests use 0)

/** fetch with retries for "too many requests" and server errors, honouring Retry-After. */
export async function politeFetch(url, fetchImpl, { tries = 5, pause = PAUSE } = {}) {
  let delay = 2000;
  for (let i = 1; ; i++) {
    const res = await fetchImpl(url, { headers: { "User-Agent": UA } });
    if (res.ok || i >= tries || !(res.status === 429 || res.status >= 500)) return res;
    const after = Number(res.headers?.get?.("retry-after"));
    await wait(pause === 0 ? 0 : Math.min(Number.isFinite(after) && after > 0 ? after * 1000 : delay, 30000));
    delay *= 2;
  }
}

const stripHtml = (s = "") => s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const exists = (p) => access(p).then(() => true, () => false);
const readJson = async (p, fallback) => { try { return JSON.parse(await readFile(p, "utf8")); } catch { return fallback; } };
export const safeName = (file) =>
  file.replace(/\.[a-z0-9]+$/i, "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

async function api(params, fetchImpl, base = API) {
  const url = `${base}?${new URLSearchParams({ format: "json", formatversion: "2", origin: "*", ...params })}`;
  const res = await politeFetch(url, fetchImpl);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Map requested title -> final page, following normalisation and redirects. */
function backMap(batch, query) {
  const back = new Map(batch.map((t) => [t, t]));
  for (const n of query?.normalized ?? []) back.set(n.to, back.get(n.from) ?? n.from);
  for (const r of query?.redirects ?? []) back.set(r.to, back.get(r.from) ?? r.from);
  return back;
}

/** Lead image file name per Wikipedia article title (free images only). */
export async function lookupLeadImages(titles, fetchImpl = fetch) {
  const out = new Map();
  for (let i = 0; i < titles.length; i += 40) {
    const batch = titles.slice(i, i + 40);
    const data = await api({ action: "query", prop: "pageimages", piprop: "name", pilicense: "free", redirects: "1", titles: batch.join("|") }, fetchImpl);
    const back = backMap(batch, data.query);
    for (const p of data.query?.pages ?? []) {
      if (!p.missing && p.pageimage) out.set(back.get(p.title) ?? p.title, p.pageimage);
    }
  }
  return out;
}

/**
 * Licence, author and a 960px URL for many files.
 * Value: credit object (free) · null (exists, not freely licensed) · absent (file not found).
 * The returned map's `licences` map holds the licence name Wikimedia gave each file, for the build report.
 *
 * Note: asked on English Wikipedia, a file stored on Commons comes back marked "missing" (it has no
 * local page) but still carries its imageinfo — so imageinfo decides, not the "missing" flag.
 * Files English Wikipedia says nothing useful about are asked again on Commons directly.
 */
export async function lookupFiles(files, fetchImpl = fetch) {
  const out = new Map();
  out.licences = new Map();
  const ask = async (names, base) => {
    for (let i = 0; i < names.length; i += 20) {
      const batch = names.slice(i, i + 20).map((f) => `File:${f}`);
      let cont = {};
      for (let round = 0; round < 10; round++) {
        const data = await api({ action: "query", prop: "imageinfo", iiprop: "url|extmetadata|size", iiurlwidth: String(WIDTH), titles: batch.join("|"), ...cont }, fetchImpl, base);
        const back = backMap(batch, data.query);
        for (const p of data.query?.pages ?? []) {
          const requested = (back.get(p.title) ?? p.title).replace(/^File:/, "");
          const info = p.imageinfo?.[0];
          if (!info) continue; // decided below: asked again on Commons, else "file not found"
          const meta = info.extmetadata ?? {};
          const license = stripHtml(meta.LicenseShortName?.value);
          out.licences.set(requested, license || "no licence given");
          out.set(requested, ALLOWED.test(license) ? {
            url: info.thumburl ?? info.url,
            width: info.thumbwidth ?? info.width,
            height: info.thumbheight ?? info.height,
            license,
            licenseUrl: meta.LicenseUrl?.value ?? null,
            author: stripHtml(meta.Artist?.value) || null,
            sourceUrl: info.descriptionurl,
          } : null);
        }
        if (!data.continue) break; // the API can split one answer over several replies
        cont = data.continue;
      }
    }
  };
  await ask(files, API);
  const left = files.filter((f) => !out.has(f));
  if (left.length) await ask(left, COMMONS_API);
  return out;
}

const finalError = (m) => Object.assign(new Error(m), { final: true });

async function download(info, dir, base, previous, file, fetchImpl, P, pause) {
  const ext = (path.extname(new URL(info.url).pathname) || ".jpg").toLowerCase();
  const name = `${base}${ext}`;
  const dest = P(`public/${dir}/${name}`);
  if (!(previous?.file === file && previous?.src === `/${dir}/${name}` && (await exists(dest)))) {
    await wait(pause); // spread requests out so Wikimedia doesn't rate-limit the build
    const img = await politeFetch(info.url, fetchImpl, { pause });
    if (!img.ok) throw new Error(`image HTTP ${img.status}`);
    await writeFile(dest, Buffer.from(await img.arrayBuffer()));
  }
  const { url, ...credit } = info;
  return { src: `/${dir}/${name}`, file, ...credit };
}

/** Portrait titles and chapter photos, read from the founder files. */
export async function readPlan(dir = P("content/founders")) {
  const titles = {};
  const photos = {};
  let files = [];
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith(".json"));
  } catch {
    return { titles, photos };
  }
  for (const file of files) {
    const f = await readJson(`${dir}/${file}`, null);
    if (!f?.slug) continue;
    titles[f.slug] = f.wikipedia ?? null;
    for (const c of f.chapters ?? []) if (c.photo?.file) (photos[f.slug] ??= {})[c.slug] = c.photo;
  }
  return { titles, photos };
}

/** Written to public/images-report.json so anyone can check what the last build saved, without the build log. */
async function writeReport(P, report) {
  try {
    await writeFile(P("public/images-report.json"), JSON.stringify({ builtAt: new Date().toISOString(), userAgent: UA, ...report }, null, 2) + "\n");
  } catch { /* report is only for checking */ }
}

/** Copy saved images between public/ and the build cache. Missing files are skipped. */
async function copyImages(entries, from, to) {
  for (const e of entries) {
    if (!e?.src || e.remote) continue;
    const a = path.join(from, e.src), b = path.join(to, e.src);
    if ((await exists(a)) && !(await exists(b))) {
      await mkdir(path.dirname(b), { recursive: true });
      await copyFile(a, b).catch(() => {});
    }
  }
}

export async function run({ fetchImpl = fetch, log = console.log, root = ROOT, pause = 400 } = {}) {
  PAUSE = pause;
  const P = (p) => path.join(root, p);
  const cache = P(CACHE);
  const { titles, photos } = await readPlan(P("content/founders"));
  let prevPortraits = await readJson(P("src/content/portraits.generated.json"), {});
  let prevPhotos = await readJson(P("src/content/photos.generated.json"), {});
  await mkdir(P("public/portraits"), { recursive: true });
  await mkdir(P("public/photos"), { recursive: true });

  // A fresh build (e.g. on Vercel) starts with no images: bring back the ones saved by the last build.
  const cachedPortraits = await readJson(path.join(cache, "portraits.json"), {});
  const cachedPhotos = await readJson(path.join(cache, "photos.json"), {});
  if (!Object.keys(prevPortraits).length && Object.keys(cachedPortraits).length) prevPortraits = cachedPortraits;
  if (!Object.keys(prevPhotos).length && Object.keys(cachedPhotos).length) prevPhotos = cachedPhotos;
  await copyImages([...Object.values(prevPortraits), ...Object.values(prevPhotos)], path.join(cache, "files"), P("public"));

  const people = Object.entries(titles).filter(([, t]) => t);
  const photoFiles = [...new Set(Object.values(photos).flatMap((ch) => Object.values(ch).map((x) => x.file)))];

  let leads, infos;
  try {
    leads = await lookupLeadImages(people.map(([, t]) => t), fetchImpl);
    infos = await lookupFiles([...new Set([...leads.values(), ...photoFiles])], fetchImpl);
  } catch (e) {
    log(`[images] Wikimedia not reachable (${e.message}). Keeping ${Object.keys(prevPortraits).length} portrait(s) and ${Object.keys(prevPhotos).length} photo(s) already saved.`);
    await writeFile(P("src/content/portraits.generated.json"), JSON.stringify(prevPortraits, null, 2) + "\n");
    await writeFile(P("src/content/photos.generated.json"), JSON.stringify(prevPhotos, null, 2) + "\n");
    await writeReport(P, { wikimedia: `not reachable: ${e.message}`, portraitsKept: Object.keys(prevPortraits).length, photosKept: Object.keys(prevPhotos).length });
    return { portraits: prevPortraits, photos: prevPhotos };
  }

  // When the build server can't download a free image, readers' browsers load it straight from
  // Wikimedia instead (a standard-size thumbnail, which Wikimedia serves to browsers).
  const linked = (info, file) => { const { url, ...credit } = info; return { src: url, file, remote: true, ...credit }; };
  const problems = { portraits: {}, photos: {} };

  const portraits = {};
  for (const [slug, title] of people) {
    const file = leads.get(title);
    let info;
    try {
      if (!file) throw finalError("no free lead image");
      info = infos.get(file);
      if (info === undefined) throw finalError(`file not found (${file})`);
      if (!info) throw finalError(`licence not allowed (${infos.licences?.get(file)})`);
      portraits[slug] = await download(info, "portraits", slug, prevPortraits[slug], file, fetchImpl, P, pause);
    } catch (e) {
      problems.portraits[slug] = e.message;
      // keep an earlier copy only for temporary download problems, never for "not free" or "not found"
      if (e.final) log(`[images] portrait ${slug}: ${e.message}, using initials`);
      else if (prevPortraits[slug]?.file === file && !prevPortraits[slug].remote) portraits[slug] = prevPortraits[slug];
      else { portraits[slug] = linked(info, file); log(`[images] portrait ${slug}: ${e.message}, linking to Wikimedia instead`); }
    }
  }

  const saved = {};
  for (const file of photoFiles) {
    let info;
    try {
      info = infos.get(file);
      if (info === undefined) throw finalError("file not found");
      if (!info) throw finalError(`licence not allowed (${infos.licences?.get(file)})`);
      saved[file] = await download(info, "photos", safeName(file), prevPhotos[file], file, fetchImpl, P, pause);
    } catch (e) {
      problems.photos[file] = e.message;
      if (e.final) log(`[images] photo "${file}": ${e.message}, left out`);
      else if (prevPhotos[file] && !prevPhotos[file].remote) saved[file] = prevPhotos[file];
      else { saved[file] = linked(info, file); log(`[images] photo "${file}": ${e.message}, linking to Wikimedia instead`); }
    }
  }

  await writeFile(P("src/content/portraits.generated.json"), JSON.stringify(portraits, null, 2) + "\n");
  await writeFile(P("src/content/photos.generated.json"), JSON.stringify(saved, null, 2) + "\n");
  try {
    await mkdir(path.join(cache, "files"), { recursive: true });
    await copyImages([...Object.values(portraits), ...Object.values(saved)], P("public"), path.join(cache, "files"));
    await writeFile(path.join(cache, "portraits.json"), JSON.stringify(portraits));
    await writeFile(path.join(cache, "photos.json"), JSON.stringify(saved));
  } catch { /* the cache is only a speed-up */ }
  const count = (o) => ({ total: Object.keys(o).length, downloaded: Object.values(o).filter((x) => !x.remote).length, linked: Object.values(o).filter((x) => x.remote).length });
  await writeReport(P, { wikimedia: "reachable", portraits: { of: people.length, ...count(portraits) }, photos: { of: photoFiles.length, ...count(saved) }, problems });
  log(`[images] portraits: ${count(portraits).downloaded} downloaded, ${count(portraits).linked} linked, of ${people.length}. Chapter photos: ${count(saved).downloaded} downloaded, ${count(saved).linked} linked, of ${photoFiles.length}.`);
  return { portraits, photos: saved };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.env.FTF_SKIP_IMAGES === "1") console.log("[images] skipped (FTF_SKIP_IMAGES=1)");
  else run().catch((e) => console.log(`[images] skipped: ${e.message}`));
}
