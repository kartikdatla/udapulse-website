# udapulse.co.uk redesign: design

Date: 7 December 2026. Owner: Dr Kartik Datla. Status: for approval. Builder check done; Kartik's answers on the calculator, sources and nations are in.

## Why

UDA Pulse 9.0.0 is in App Review. The website is seven hand-written HTML pages that copy the same
header, footer and structured data by hand. That is how a superseded urgent care fee (£75) ended up
in about 20 places. Kartik wants the site rebuilt so that:

- a dentist who searches for UDA tracking understands what the app is, sees it working and installs it;
- the site ranks on Google and is quoted by AI answers (ChatGPT, Google AI Overviews, Perplexity) for
  the questions dentists actually ask about UDAs and the NHS contract;
- existing users have a detailed, searchable user guide.

Success: the site answers the common UDA questions better than anything else on the web, every figure
matches the app, and each page gives a clear route to the App Store.

## Who it is for, and what each needs

1. **The worried associate** ("am I on track for my UDAs", "UDA calculator"): in the first screen, what
   the app does, Home in motion, free to start, App Store button.
2. **The fact-checker** ("how many UDAs is a crown", "urgent care fee 2026"): a clear answer in the first
   two sentences of a page, then detail. Arrives from Google or an AI answer. Main source of traffic.
3. **The new user** ("UDA Pulse widget", arrives from the app): the guide, by chapter, searchable.
4. **Therapists, hygienists, locums, private and salaried dentists**: proof the app is for them too.

## Goals

- Structure C (chosen): home, feature pages, role pages, a guide in chapters, a "UDA answers" library
  with a free UDA calculator. About 40 pages.
- Look: match the app (chosen). Light grey-blue background (#E8EEF5 to #DFE7F1), ink #14161A,
  secondary text #4A515B, cards white with edge #E3E6EA, the app's blue #2447C4 for accents, ahead
  #166534, behind #92400E. One typeface: Outfit (300, 400, 500, 600, 700), self-hosted.
- Motion: short looping clips recorded from the app (chosen and approved), plus the animated voice demo.
- Every page: answer first, short FAQ, JSON-LD, "Last checked" date, related links, App Store link.

## Non-goals

- No blog, newsletter, accounts, comments or analytics (the privacy policy promises no analytics; adding
  any needs the policy changed first).
- No Android Play Store link until Android has been tested on a device and is listed (the store button
  shows only when a URL is set).
- No change to the app, except as a data source (read only).

## Anti-goals (failure even if it works)

- Any figure on the site that disagrees with the app's sources.
- Invented claims: testimonials, ratings, user numbers, awards, "compliant" badges, "on-device" voice,
  cloud backup, "the only" comparisons. Prices are not stated (shown in the app); Premium is monthly only.
- "Specialist" wording.
- Text hidden until JavaScript or an animation runs. Crawlers and AI tools must get the full text in the
  HTML.
- Broken existing URLs.
- A heavy site: the home page should load under about 1 MB on first view, with clips loading only when
  scrolled to.

## Approaches considered

1. **Next.js static export with Tailwind (chosen).** Kartik's usual stack (portfolio site uses Next.js,
   Tailwind, Framer Motion). `output: 'export'` turns every page into plain HTML at build time; Netlify
   serves the `out` folder. Guide and answer pages in MDX; feature and role pages from shared templates.
   Framer Motion only for scroll-in clip play and small reveals. Trade-off: a little more JavaScript than
   Astro.
2. **Astro.** Built for content sites, ships no JavaScript by default, slightly faster. Rejected: a tool
   Kartik does not use elsewhere.
3. **Keep hand-written HTML.** Rejected: the duplication that caused the £75 error.

## Pages and URLs

Existing URLs keep working (same path or a 301):

| Now | After |
|---|---|
| `/` | Home |
| `/guide/` | Guide index (chapters below it) |
| `/nhs-contract-guide/` | Kept as the long pillar article under UDA answers, same URL |
| `/privacy-policy/`, `/terms/` | Same URLs, same text (privacy must keep matching the app's PrivacyPolicyScreen) |
| `/ai/`, `/llms.txt`, `/api/metadata.json`, `/.well-known/ai-plugin.json` | Kept, generated from the same content |
| `/privacy`, `/uda-pulse/*` | Existing 301s kept |

New sections:

- **Features** `/features/<slug>/` (7): logging (tap, batch, voice, Siri, earlier days, shared courses);
  pace and targets; pay check; tax estimate; private work; more than one practice; reports and records
  (Compass, FP17 claims calendar, CPD, invoices, lab bills, expenses).
- **For you** `/for/<role>/` (6): associates, dental therapists, dental hygienists, locums, private
  dentists, salaried dentists.
- **Guide** `/guide/<chapter>/` (about 12): getting started; logging; shared courses; earlier days and
  Earlier months; Home and widgets; Siri and voice; pay check; tax; private treatments and payments;
  practices and working days; reports and exports; backups and your data. With a client-side search box
  over the guide.
- **UDA answers** `/uda/<slug>/` (about 15): UDA calculator; what is a UDA; how many UDAs is each band;
  how many UDAs is a crown / filling / denture / root canal; urgent care fee 2026/27; complex care
  pathways; what happens if I miss my UDA target (clawback); how much is a UDA worth; FP17 62-day
  deadline; Regulation 11 replacements; NHS dental contract 2026/27 (pillar, at its current URL).
- **Core**: download/pricing (`/download/`), about (`/about/`: who made it, how figures are checked).

## Home page (top to bottom, approved on board 3)

1. Headline "Know where you stand on your UDAs, every day", one-line subhead naming NHS, mixed and
   private dentists, therapists and hygienists; App Store button; "Free to start", "No account"; the
   log-a-band clip in a phone frame.
2. Two plain sentences saying what UDA Pulse is and who made it (written to be quoted).
3. Six feature cards, each linking to its feature page; two carry clips (voice animation, pay check).
4. Who it's for: six role links.
5. The UDA-a-day calculator, working on the page.
6. Private by design (wording from the privacy policy).
7. Free and Premium lists (from the app's tiers.ts), Premium monthly.
8. 8 to 10 FAQs, each linking to an answer page.
9. Footer: download, guide, UDA answers, privacy, terms, "Made by Dr Kartik Datla, NHS dentist".

## Clips (approved)

Recorded from the iOS simulator with the sample dentist, real taps via idb, touch ring drawn in.
Now stored in this repo: `media/clips/` (outputs) and `tools/clips/` (drive.py, process.py, ring.png,
tap logs, and `voice-animation-reference.html` holding the approved voice animation CSS):
`01-log-band`, `02-earlier-shared`, `03-paycheck`, `04-tax`, `05-private`, `06-reports`; each as MP4
(H.264) and WebM (VP9) at 600 px wide, 120 to 600 KB, plus a poster JPEG. The private clip was recorded
on a build with the Save fix (app commit 5e3d98a2).
Played with `autoplay muted loop playsinline`, loaded and started only when on screen
(IntersectionObserver), paused off screen; under `prefers-reduced-motion` the poster shows instead.
Voice: a CSS animation (approved, board 4 in the planner) over a Home still, showing someone saying
"two band 1s and a crown at 650" and the card going Listening, then "Save this?" with "2 × Band 1" and
"Crown · £650 · paid in full", then Saved. The wording matches the app's tests
(`src/__tests__/voiceSafety.test.ts`). Reduced motion shows the "Save this?" state still.

## Facts come from the app

A script in the website repo (`scripts/sync-from-app.mjs`) reads from the app repo at
`../UDA Pulse` and writes `content/app-facts.json`, committed to the website repo (Netlify does not
have the app repo, so the build reads the committed JSON). It carries:

- contract figures from `src/constants/nhsContract.ts` (urgent fee and split, courses per £10,000,
  urgent UDA rule and rounding, pathway fees and dates) and band UDA values from `src/types/index.ts`;
- pace rules from `src/engine/pace.ts` (96% tolerance, too-early period);
- bank holidays from `src/constants/bankHolidays.generated.ts`;
- every row marked confirmed in `docs/research/2026-11-15-figures.md`, with its NHS source (decided:
  confirmed rows are an approved source). Rows marked UNVERIFIED, and placeholder values such as the
  app's default nominal UDA value (£35.44) and the £28 placeholder rate, never appear on the site.
  "How much is a UDA worth" explains how to find your own value instead of giving a national figure;
- free and Premium lists from `src/data/tiers.ts`;
- version and build from `app.json`;
- the privacy policy text and its last-updated date from `src/screens/legal/PrivacyPolicyScreen.tsx`.

Pages use these values, never typed numbers. A build check fails if a page contains a £ figure for a
contract value that is not from app-facts.json (a simple allow-list check). The guide is written for the
web from the app's Feature Guide and help articles; the script also writes a list of help article titles
and their updated dates so stale chapters can be spotted.

## SEO, AI search and ranking

- Each page: unique title and meta description; one H1 that is the question or topic; the answer in the
  first two sentences; then detail; a short FAQ; "Last checked: <date>"; author (Dr Kartik Datla, NHS
  dentist, GDC registered) and an about link for E-E-A-T.
- JSON-LD: `SoftwareApplication` (home, download), `FAQPage` (pages with FAQs, matching the visible FAQ
  exactly), `HowTo` (guide chapters with steps), `Article` with author and dateModified (answers),
  `BreadcrumbList` (all), `Organization`/`Person` (about). Validated at build.
- Internal links: every answer page links to two or three related answers and the most relevant feature
  page; every feature page links to its guide chapter.
- `sitemap.xml` and `robots.txt` generated, with real lastmod dates; AI crawlers allowed as now.
- `llms.txt` and `/ai/` regenerated from the same content, with citation-ready one-paragraph answers.
- Open Graph and Twitter images per section (built at build time from a template), absolute URLs.
- Speed: static HTML, self-hosted Outfit with `font-display: swap` and preload of 400/600, images as
  WebP/AVIF with sizes, clips lazy. Target Lighthouse 95+ on mobile for performance, accessibility,
  best practices and SEO.
- The calculator page is the main link-earning asset: shareable result URL (query string with no
  personal data, only the numbers entered), a printable result.

## UDA calculator (decided: works like the app)

England only (with a note that Wales used UDAs until 31 March 2026). Same logic as the app's
`computePace` in `src/engine/pace.ts`, ported and tested against the app's own test cases.

Inputs: annual UDA target; UDAs done so far; working days done and working days in the contract year,
either typed or worked out from a start date, days worked per week and England and Wales bank holidays
(from app-facts); optional carried-forward UDAs; optional UDA rate. Contract year 1 April to 31 March.

Output: UDAs a day needed for the rest of the year; projected year end (done + done × remaining ÷
elapsed, as the app); which of the app's results applies (on track; within tolerance, 96 to 100%;
clawback risk; too early to tell in the first 10 working days); with a UDA rate, the money at risk.
A line linking to the app ("UDA Pulse does this every day from what you log").

Shareable link: the numbers entered only, in the query string. Runs in the browser only. The 96%
tolerance and the 10-day rule come from app-facts, not typed in.

## Nations (decided)

UDA pages, the calculator and UDA FAQs are about England's 2026/27 contract, each with one line saying
Wales used UDAs until 31 March 2026 and Scotland and Northern Ireland never did. Role pages, private
work, pay check and tax pages speak to dentists in all four nations, because those parts of the app work
everywhere (tax covers England, Wales, Northern Ireland and Scotland).

## Accessibility

WCAG 2.2 AA: contrast checked against the palette above; every clip has a text description and a
pause control; the voice animation has a text equivalent; keyboard navigation; skip link; visible
focus; reduced motion respected throughout.

## Deployment

Same Netlify site, same domain. `netlify.toml` build command `npm run build`, publish `out`. Security
headers kept. The redesign is developed on a branch and previewed on a Netlify deploy preview before
it replaces `main`. Push and go-live only with Kartik's say-so.

## Left to the builder

Component structure, MDX setup, the exact search library (client-side, small), the OG image template,
exact copy for each page within the rules above (Kartik reviews copy on the preview).

## Open item outside this project

Build 94 (in review) has a bug: Save on a detailed private entry stays greyed out until something else
is tapped. Fixed in the app (commit 5e3d98a2); needs a 9.0.1 build when Kartik says so.
