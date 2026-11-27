// Unit tests for the automatic image script. Run: npm run test:unit
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { readPlan, safeName, run, politeFetch } from "../../scripts/fetch-images.mjs";
import { readFile, rm } from "node:fs/promises";

test("safeName makes file-system friendly names", () => {
  assert.equal(safeName("Garage of Steve Jobs (2).jpg"), "garage-of-steve-jobs-2");
  assert.equal(safeName("Ünïcode Fïle.PNG"), "unicode-file");
});

test("readPlan collects portrait titles and chapter photos from founder files", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "ftf-"));
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "a.json"), JSON.stringify({ slug: "a", wikipedia: "Person A", chapters: [{ slug: "one", photo: { file: "A.jpg", alt: "x", caption: "y" } }, { slug: "two" }] }));
  await writeFile(path.join(dir, "b.json"), JSON.stringify({ slug: "b", wikipedia: null, chapters: [] }));
  const { titles, photos } = await readPlan(dir);
  assert.deepEqual(titles, { a: "Person A", b: null });
  assert.deepEqual(Object.keys(photos), ["a"]);
  assert.equal(photos.a.one.file, "A.jpg");
});

test("readPlan copes with a missing folder", async () => {
  const { titles, photos } = await readPlan(path.join(tmpdir(), "does-not-exist-ftf"));
  assert.deepEqual(titles, {});
  assert.deepEqual(photos, {});
});

/** A throwaway project folder with one founder and earlier-saved credits. */
async function fixture(prev = {}) {
  const root = await mkdtemp(path.join(tmpdir(), "ftf-run-"));
  await mkdir(path.join(root, "content/founders"), { recursive: true });
  await mkdir(path.join(root, "src/content"), { recursive: true });
  await writeFile(path.join(root, "content/founders/a.json"), JSON.stringify({ slug: "a", wikipedia: "Person A", chapters: [{ slug: "one", photo: { file: "Old shop.jpg", alt: "x", caption: "y" } }] }));
  await writeFile(path.join(root, "src/content/portraits.generated.json"), JSON.stringify(prev.portraits ?? {}));
  await writeFile(path.join(root, "src/content/photos.generated.json"), JSON.stringify(prev.photos ?? {}));
  return root;
}
const credit = (file) => ({ src: "/x.jpg", file, width: 800, height: 600, license: "CC BY 4.0", licenseUrl: null, author: "A", sourceUrl: "https://x" });

/** Fake Wikimedia: every title has a lead image; files get the given licence; image downloads can fail. */
const isApi = (url) => new URL(url).pathname.endsWith("/api.php");
const wikimedia = ({ license, downloads = true, missing = false }) => async (url) => {
  const u = new URL(url);
  if (!isApi(url)) {
    if (!downloads) throw new Error("download failed");
    return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) };
  }
  const titles = (u.searchParams.get("titles") || "").split("|").filter(Boolean);
  if (u.searchParams.get("prop") === "pageimages") return { ok: true, json: async () => ({ query: { pages: titles.map((t) => ({ title: t, pageimage: "Person A.jpg" })) } }) };
  return { ok: true, json: async () => ({ query: { pages: titles.map((t) => ({ title: t, ...(missing ? { missing: true, known: true, imagerepository: "shared" } : {}), imageinfo: [{ thumburl: "https://upload.example/a.jpg", thumbwidth: 800, thumbheight: 1000, descriptionurl: "https://x", extmetadata: { LicenseShortName: { value: license } } }] })) } }) };
};

test("run keeps already-saved images when Wikimedia is unreachable", async () => {
  const root = await fixture({ portraits: { a: credit("Person A.jpg") } });
  const lines = [];
  const out = await run({ root, fetchImpl: async () => { throw new Error("offline"); }, log: (l) => lines.push(l), pause: 0 });
  assert.ok(out.portraits.a);
  assert.match(lines.join("\n"), /not reachable/);
});

test("run saves free images with their credits", async () => {
  const root = await fixture();
  const out = await run({ root, fetchImpl: wikimedia({ license: "CC BY-SA 4.0" }), log: () => {}, pause: 0 });
  assert.equal(out.portraits.a.license, "CC BY-SA 4.0");
  assert.ok(out.photos["Old shop.jpg"]);
});

test("run drops earlier copies once Wikimedia says they are not free", async () => {
  const root = await fixture({ portraits: { a: credit("Person A.jpg") }, photos: { "Old shop.jpg": credit("Old shop.jpg") } });
  const out = await run({ root, fetchImpl: wikimedia({ license: "All rights reserved" }), log: () => {}, pause: 0 });
  assert.deepEqual(out.portraits, {});
  assert.deepEqual(out.photos, {});
});

test("run keeps earlier copies when only the download fails", async () => {
  const root = await fixture({ portraits: { a: credit("Person A.jpg") }, photos: { "Old shop.jpg": credit("Old shop.jpg") } });
  const out = await run({ root, fetchImpl: wikimedia({ license: "CC BY 4.0", downloads: false }), log: () => {}, pause: 0 });
  assert.ok(out.portraits.a);
  assert.ok(out.photos["Old shop.jpg"]);
});

test("politeFetch retries after 'too many requests' and then succeeds", async () => {
  let calls = 0;
  const res = await politeFetch("https://upload.example/a.jpg", async () => (++calls < 3 ? { ok: false, status: 429, headers: new Headers() } : { ok: true, status: 200 }), { pause: 0 });
  assert.equal(res.ok, true);
  assert.equal(calls, 3);
});

test("politeFetch gives up on a plain 404 without retrying", async () => {
  let calls = 0;
  const res = await politeFetch("https://upload.example/a.jpg", async () => (calls++, { ok: false, status: 404, headers: new Headers() }), { pause: 0 });
  assert.equal(res.ok, false);
  assert.equal(calls, 1);
});

test("run asks Wikimedia for a standard 960px thumbnail", async () => {
  const root = await fixture();
  const widths = [];
  const base = wikimedia({ license: "CC BY 4.0" });
  await run({ root, pause: 0, log: () => {}, fetchImpl: async (url) => { const w = new URL(url).searchParams.get("iiurlwidth"); if (w) widths.push(w); return base(url); } });
  assert.deepEqual([...new Set(widths)], ["960"]);
});

test("a fresh checkout reuses images saved in the build cache instead of downloading again", async () => {
  const root = await fixture();
  await run({ root, fetchImpl: wikimedia({ license: "CC BY 4.0" }), log: () => {}, pause: 0 });
  // simulate a new Vercel build: generated files reset, public images gone, cache kept
  await writeFile(path.join(root, "src/content/portraits.generated.json"), "{}");
  await writeFile(path.join(root, "src/content/photos.generated.json"), "{}");
  await rm(path.join(root, "public"), { recursive: true, force: true });
  let downloads = 0;
  const base = wikimedia({ license: "CC BY 4.0" });
  const out = await run({ root, pause: 0, log: () => {}, fetchImpl: async (url) => { if (!isApi(url)) downloads++; return base(url); } });
  assert.equal(downloads, 0);
  assert.ok(out.portraits.a);
  const saved = JSON.parse(await readFile(path.join(root, "src/content/portraits.generated.json"), "utf8"));
  assert.ok(saved.a);
  await readFile(path.join(root, "public", saved.a.src)); // the file is back in public/
});

test("a fresh checkout keeps cached images even when Wikimedia is down", async () => {
  const root = await fixture();
  await run({ root, fetchImpl: wikimedia({ license: "CC BY 4.0" }), log: () => {}, pause: 0 });
  await writeFile(path.join(root, "src/content/portraits.generated.json"), "{}");
  await rm(path.join(root, "public"), { recursive: true, force: true });
  await run({ root, pause: 0, log: () => {}, fetchImpl: async () => { throw new Error("offline"); } });
  const saved = JSON.parse(await readFile(path.join(root, "src/content/portraits.generated.json"), "utf8"));
  assert.ok(saved.a);
  await readFile(path.join(root, "public", saved.a.src));
});

test("when the build can't download a free image, it links to Wikimedia instead of showing initials", async () => {
  const root = await fixture();
  const out = await run({ root, fetchImpl: wikimedia({ license: "CC BY 4.0", downloads: false }), log: () => {}, pause: 0 });
  assert.equal(out.portraits.a.remote, true);
  assert.equal(out.portraits.a.src, "https://upload.example/a.jpg");
  assert.equal(out.portraits.a.license, "CC BY 4.0");
  const report = JSON.parse(await readFile(path.join(root, "public/images-report.json"), "utf8"));
  assert.equal(report.portraits.linked, 1);
  assert.match(report.problems.portraits.a, /download failed/);
});

test("images that aren't free are never linked", async () => {
  const root = await fixture();
  const out = await run({ root, fetchImpl: wikimedia({ license: "All rights reserved", downloads: false }), log: () => {}, pause: 0 });
  assert.deepEqual(out.portraits, {});
  assert.deepEqual(out.photos, {});
});

test("files stored on Commons (marked missing on English Wikipedia) still count when imageinfo is there", async () => {
  const root = await fixture();
  const out = await run({ root, fetchImpl: wikimedia({ license: "CC BY-SA 3.0", missing: true }), log: () => {}, pause: 0 });
  assert.equal(out.portraits.a.license, "CC BY-SA 3.0");
  assert.ok(out.photos["Old shop.jpg"]);
});

test("follows the API's continue replies and asks Commons for files English Wikipedia lacks", async () => {
  const root = await fixture();
  const hosts = [];
  let enCalls = 0;
  const free = { thumburl: "https://upload.example/a.jpg", thumbwidth: 960, thumbheight: 1200, descriptionurl: "https://x", extmetadata: { LicenseShortName: { value: "CC BY 4.0" } } };
  const fetchImpl = async (url) => {
    const u = new URL(url);
    if (!isApi(url)) return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) };
    hosts.push(u.hostname);
    const titles = (u.searchParams.get("titles") || "").split("|").filter(Boolean);
    if (u.searchParams.get("prop") === "pageimages") return { ok: true, json: async () => ({ query: { pages: titles.map((t) => ({ title: t, pageimage: "Person A.jpg" })) } }) };
    if (u.hostname === "en.wikipedia.org") {
      enCalls++;
      // first reply: only the portrait; second reply (after continue): nothing for the photo
      if (!u.searchParams.get("iicontinue")) return { ok: true, json: async () => ({ continue: { iicontinue: "x", continue: "||" }, query: { pages: titles.map((t) => (t === "File:Person A.jpg" ? { title: t, imageinfo: [free] } : { title: t, missing: true })) } }) };
      return { ok: true, json: async () => ({ query: { pages: titles.map((t) => ({ title: t, missing: true })) } }) };
    }
    return { ok: true, json: async () => ({ query: { pages: titles.map((t) => ({ title: t, imageinfo: [free] })) } }) };
  };
  const out = await run({ root, fetchImpl, log: () => {}, pause: 0 });
  assert.equal(enCalls, 2);
  assert.ok(hosts.includes("commons.wikimedia.org"));
  assert.ok(out.portraits.a);
  assert.ok(out.photos["Old shop.jpg"]);
});

test("the report names the licence Wikimedia gave a rejected image", async () => {
  const root = await fixture();
  await run({ root, fetchImpl: wikimedia({ license: "Fair use" }), log: () => {}, pause: 0 });
  const report = JSON.parse(await readFile(path.join(root, "public/images-report.json"), "utf8"));
  assert.match(report.problems.portraits.a, /licence not allowed \(Fair use\)/);
});
