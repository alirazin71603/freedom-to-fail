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
 * licence is public domain, CC0, CC BY or CC BY-SA. Kept images are downloaded at 800px
 * into public/portraits and public/photos, and their credits are written to
 * src/content/portraits.generated.json and src/content/photos.generated.json.
 *
 * It never fails the build. Anything it cannot fetch is left out (portraits fall back to
 * initials; chapters simply show no photo). Images already downloaded are reused, so a
 * build without network keeps them. FTF_SKIP_IMAGES=1 skips fetching.
 */
import { mkdir, readFile, writeFile, access, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const P = (p) => path.join(ROOT, p);
const API = "https://en.wikipedia.org/w/api.php";
const UA = "FreedomToFail/1.0 (founder case-study site; image credits shown on every page)";
const ALLOWED = /^(public domain|pd\b|cc0|cc[ -]by(?:[ -]sa)?\b)/i;
const WIDTH = 800;

const stripHtml = (s = "") => s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const exists = (p) => access(p).then(() => true, () => false);
const readJson = async (p, fallback) => { try { return JSON.parse(await readFile(p, "utf8")); } catch { return fallback; } };
export const safeName = (file) =>
  file.replace(/\.[a-z0-9]+$/i, "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

async function api(params, fetchImpl) {
  const url = `${API}?${new URLSearchParams({ format: "json", formatversion: "2", origin: "*", ...params })}`;
  const res = await fetchImpl(url, { headers: { "User-Agent": UA } });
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

/** Licence, author and an 800px URL for many files. Value is null when missing or not freely licensed. */
export async function lookupFiles(files, fetchImpl = fetch) {
  const out = new Map();
  for (let i = 0; i < files.length; i += 40) {
    const batch = files.slice(i, i + 40).map((f) => `File:${f}`);
    const data = await api({ action: "query", prop: "imageinfo", iiprop: "url|extmetadata|size", iiurlwidth: String(WIDTH), titles: batch.join("|") }, fetchImpl);
    const back = backMap(batch, data.query);
    for (const p of data.query?.pages ?? []) {
      const requested = (back.get(p.title) ?? p.title).replace(/^File:/, "");
      if (p.missing) continue; // not on Commons: reported as "file not found"
      const info = p.imageinfo?.[0];
      if (!info) { out.set(requested, null); continue; }
      const meta = info.extmetadata ?? {};
      const license = stripHtml(meta.LicenseShortName?.value);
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
  }
  return out;
}

const finalError = (m) => Object.assign(new Error(m), { final: true });

async function download(info, dir, base, previous, file, fetchImpl, P) {
  const ext = (path.extname(new URL(info.url).pathname) || ".jpg").toLowerCase();
  const name = `${base}${ext}`;
  const dest = P(`public/${dir}/${name}`);
  if (!(previous?.file === file && previous?.src === `/${dir}/${name}` && (await exists(dest)))) {
    const img = await fetchImpl(info.url, { headers: { "User-Agent": UA } });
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

export async function run({ fetchImpl = fetch, log = console.log, root = ROOT } = {}) {
  const P = (p) => path.join(root, p);
  const { titles, photos } = await readPlan(P("content/founders"));
  const prevPortraits = await readJson(P("src/content/portraits.generated.json"), {});
  const prevPhotos = await readJson(P("src/content/photos.generated.json"), {});
  await mkdir(P("public/portraits"), { recursive: true });
  await mkdir(P("public/photos"), { recursive: true });

  const people = Object.entries(titles).filter(([, t]) => t);
  const photoFiles = [...new Set(Object.values(photos).flatMap((ch) => Object.values(ch).map((x) => x.file)))];

  let leads, infos;
  try {
    leads = await lookupLeadImages(people.map(([, t]) => t), fetchImpl);
    infos = await lookupFiles([...new Set([...leads.values(), ...photoFiles])], fetchImpl);
  } catch (e) {
    log(`[images] Wikimedia not reachable (${e.message}). Keeping ${Object.keys(prevPortraits).length} portrait(s) and ${Object.keys(prevPhotos).length} photo(s) already saved.`);
    return { portraits: prevPortraits, photos: prevPhotos };
  }

  const portraits = {};
  for (const [slug, title] of people) {
    const file = leads.get(title);
    try {
      if (!file) throw finalError("no free lead image");
      const info = infos.get(file);
      if (!info) throw finalError("licence not allowed");
      portraits[slug] = await download(info, "portraits", slug, prevPortraits[slug], file, fetchImpl, P);
    } catch (e) {
      // keep an earlier copy only for temporary download problems, never for "not free" or "not found"
      if (e.final || !prevPortraits[slug] || prevPortraits[slug].file !== file) log(`[images] portrait ${slug}: ${e.message}, using initials`);
      else portraits[slug] = prevPortraits[slug];
    }
  }

  const saved = {};
  for (const file of photoFiles) {
    try {
      const info = infos.get(file);
      if (info === undefined) throw finalError("file not found");
      if (!info) throw finalError("licence not allowed");
      saved[file] = await download(info, "photos", safeName(file), prevPhotos[file], file, fetchImpl, P);
    } catch (e) {
      if (!e.final && prevPhotos[file]) saved[file] = prevPhotos[file];
      else log(`[images] photo "${file}": ${e.message}, left out`);
    }
  }

  await writeFile(P("src/content/portraits.generated.json"), JSON.stringify(portraits, null, 2) + "\n");
  await writeFile(P("src/content/photos.generated.json"), JSON.stringify(saved, null, 2) + "\n");
  log(`[images] ${Object.keys(portraits).length}/${people.length} portraits and ${Object.keys(saved).length}/${photoFiles.length} chapter photos are free-licensed and saved.`);
  return { portraits, photos: saved };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.env.FTF_SKIP_IMAGES === "1") console.log("[images] skipped (FTF_SKIP_IMAGES=1)");
  else run().catch((e) => console.log(`[images] skipped: ${e.message}`));
}
