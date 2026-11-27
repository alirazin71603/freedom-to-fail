# Freedom to Fail

Long-form case studies of 50 well-known founders: what went wrong, what they did next, and exactly how they came back.

## What the site does

- **The founder wall (home).** A lit grey wall with all 50 founders hung symmetrically: five sections of ten, joined by red string. Clicking a portrait walks you into a dark doorway and the story lights up; "Back to the founder wall" zooms back out with a ring around that portrait.
- **Founder pages.** A quiet journal (light or dark, adjustable text size). Every founder has about five chapters, each claim group labelled (Documented, Reported, In the founder's own words, Our analysis, Disputed), fact boxes, "What went wrong / What came next" and "The choice / The outcome" boxes, notes on disputed or sensitive points, a five-step "How they came back", three lessons, numbered citations and a full source list, plus photos beside the text where Wikimedia has free ones.
- **Search the wall**, **Explore** (8 situations, 46 chapter picks) and **Find your founder** (3 questions → 3 chapters, shareable link).
- **Phone menu** on every page.
- **Newsletter signup** (Buttondown), **contact form** with a "Send a correction" link on every story (Resend), and **comments** (Giscus / GitHub Discussions).
- **Analytics**: Vercel Web Analytics page views, plus events for quiz results, searches, signups and messages (and Plausible, if you prefer).
- **CMS** at `/admin` (Decap CMS): edit founders, chapters, photos, sources and the Explore situations in a form. Every edit becomes a pull request with a Vercel preview; merging publishes it.

## Stack

Next.js (App Router), React, TypeScript, plain CSS. No database: content is JSON in `/content`, forms and comments use external services, everything else is static.

## Run locally

```bash
npm install
cp .env.example .env.local   # optional: fill in the services you want
npm run dev                  # http://localhost:3000
```

## Tests

```bash
npm test             # type check, lint, content check, unit tests
npm run build        # then:
npm run test:e2e     # browser tests at desktop and phone sizes (Playwright)
```

- `scripts/check-content.ts` checks every founder file: required fields, every cited source exists, every chapter has claim labels, each founder has fact boxes, decision or breakdown boxes and notes, related links and Explore picks point to real founders and chapters, and every quiz path returns three suggestions.
- `tests/unit` tests the image script (free licences only, keeps earlier copies only when a download fails, never when Wikimedia says an image isn't free).
- `tests/e2e` opens all 50 founder pages, the wall (walk in and back out), search, quiz, phone menu, forms, and the CMS endpoints. First time only: `npx playwright install chromium`.

## Editing content (CMS)

Content lives in `content/founders/<slug>.json` (one file per founder) and `content/situations.json`. You can edit those files directly, or use the CMS:

1. **Create a GitHub OAuth App** (GitHub → Settings → Developer settings → OAuth Apps → New): homepage `https://your-site`, callback `https://your-site/api/callback`.
2. In Vercel, add `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`, then redeploy.
3. Open `https://your-site/admin` and log in with GitHub. You need write access to the repository.
4. Edit and save. Each change opens a pull request; Vercel builds a preview; publish in the CMS (or merge on GitHub) to go live.

The repository name comes from Vercel automatically. Elsewhere, set `CMS_GITHUB_REPO=owner/repo`. To edit locally without GitHub, run `npx decap-server` alongside `npm run dev` and open `http://localhost:3000/admin`.

If a file is broken (a missing headline, a citation to a source that isn't listed), the build stops with a plain message naming the file and the problem, so a mistake never goes live.

## Newsletter, contact form and comments

All optional. Until a service is set up, the form tells readers it isn't switched on yet.

- **Newsletter:** create a Buttondown account, copy your API key into `BUTTONDOWN_API_KEY`. Signups are tagged `website` and with the page they came from.
- **Contact:** create a Resend account, verify your domain, then set `RESEND_API_KEY`, `CONTACT_TO` (where messages go) and `CONTACT_FROM` (a sender on your verified domain). Replies go straight to the reader. Spam protection: a hidden honeypot field, a minimum fill-in time, and a per-visitor rate limit.
- **Comments:** enable Discussions on your GitHub repository, install the giscus app, get the four values from giscus.app and set the `NEXT_PUBLIC_GISCUS_*` variables. Comments load only when a reader scrolls to them and follow light/dark mode.

## Analytics

- **Vercel Web Analytics:** in the Vercel dashboard, open the project → Analytics → Enable. Page views work on every plan (the Hobby plan includes 50,000 events a month). Custom events need Vercel Pro.
- **Events sent:** `quiz_complete` (answers, top chapter), `wall_search` (search term, results found), `newsletter_signup` (page), `contact_sent` (topic). No personal data is sent.
- **Plausible (optional):** set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` to send the same page views and events there too.

## Images are automatic

Before every build, `scripts/fetch-images.mjs` reads the founder files:

1. **Portraits:** the `wikipedia` field names an article; its lead photo is used if free-licensed.
2. **Chapter photos:** a chapter's `photo.file` names a Wikimedia Commons file.
3. Only public domain, CC0, CC BY or CC BY-SA images are kept, downloaded to `public/portraits` and `public/photos` with credits in `src/content/*.generated.json`.

Every photo shows its caption and credit. Founders without a free portrait get initials. The script never fails the build. Skip it with `FTF_SKIP_IMAGES=1`.

## Project structure

```
content/founders/*.json         one file per founder (edited by hand or in the CMS)
content/situations.json         Explore situations and chapter picks
public/admin/                   the CMS page (config served from src/app/admin/config.yml)
scripts/fetch-images.mjs        automatic portraits and chapter photos
scripts/check-content.ts        content check
src/app/page.tsx                the founder wall; wall.css holds its styles
src/app/founders/[slug]/        one article per founder
src/app/explore, quiz, about, contact
src/app/api/                    CMS login (auth, callback), subscribe, contact
src/content/                    types, loader + validator, quiz settings, library
src/components/                 wall motion, search, quiz, menu, newsletter, contact form, comments, analytics
tests/                          unit and browser tests
```

## Deploy: GitHub → Vercel

1. Push this folder to a new GitHub repository.
2. In Vercel, "Add New Project" → import the repository. The defaults are correct.
3. Add whichever environment variables you want from `.env.example`.
4. Deploy. The build log shows a line like `[images] 32/50 portraits and 41/48 chapter photos are free-licensed and saved.`

## What was tested

- `npm test` passes: type check, lint, content check (50 founders, 8 situations, 112 quiz paths) and 7 unit tests.
- 125 browser tests pass at desktop (1366px) and phone (390px) sizes against a production build with stand-in images: all 50 founder pages (chapters, labels on every claim group, boxes and notes, comeback, lessons, sources, correction link, no overflow, no errors), the symmetrical wall with five sections of ten, walking in and back out, search, the quiz, the phone menu, the newsletter and contact forms with and without keys missing, and the CMS endpoints.

## Not yet verified

- The live services need your accounts and keys: Wikimedia downloads (first Vercel build), Buttondown, Resend, Giscus, the GitHub login for the CMS, and Vercel Analytics. Each is coded to its published API and tested for the "not set up yet" path, but a real send, signup, comment or CMS login has not been made from here.
- The Decap CMS editor loads from a CDN; its form was checked against every field the founder files use, but the editor itself has not been clicked through here.
- The research is drawn from the published sources linked on each page. A specialist read of each case study is still worthwhile before wide publication.
