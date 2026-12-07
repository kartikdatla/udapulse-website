# udapulse.co.uk Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the seven hand-written pages of udapulse.co.uk with a ~40-page Next.js static site (home, features, roles, guide, UDA answers, calculator) whose facts come from the app, then deploy it after checks.

**Architecture:** Next.js App Router with `output: 'export'` in the existing website repo; Netlify publishes `out/`. Facts are synced from the app repo into a committed `content/app-facts.json`; pages are MDX (guide, answers) or typed data files (features, roles) rendered through shared templates that emit answer-first layout, FAQ and JSON-LD. Build-time scripts generate sitemap, robots, llms.txt, `/ai/`, `/api/metadata.json` and run the checks.

**Tech Stack:** Next.js 15 (App Router, static export), React 19, TypeScript strict, Tailwind CSS 3.4, `@next/mdx`, Framer Motion (scroll-in only), `next/font/google` (Outfit, self-hosted at build), Vitest for unit tests, `linkinator` for link checks, Lighthouse CI (`@lhci/cli`) for the score check.

**Spec:** `docs/superpowers/specs/2026-12-07-website-redesign-design.md`

## Global Constraints

- Every existing URL keeps working: `/`, `/guide/`, `/nhs-contract-guide/`, `/privacy-policy/`, `/terms/`, `/ai/`, `/llms.txt`, `/api/metadata.json`, `/.well-known/ai-plugin.json`, `/sitemap.xml`, `/robots.txt`; the 301s `/privacy → /privacy-policy/` and `/uda-pulse/* → /:splat` are kept. `trailingSlash: true`.
- Colours: background gradient #E8EEF5 → #DFE7F1, ink #14161A, secondary #4A515B, card #FFFFFF with edge #E3E6EA, accent #2447C4, ahead #166534, behind #92400E. Typeface Outfit only (300, 400, 500, 600, 700).
- No figure for a contract value typed into a page: all come from `content/app-facts.json`. UNVERIFIED and placeholder values (£35.44 default nominal value, £28 placeholder rate) never appear.
- Banned on the site: testimonials, ratings, user numbers, awards, "compliant", "HMRC-compliant", "GDPR compliant", "on-device" (for voice), "offline" claims, "iCloud backup"/"Google Drive backup" as features, "the only", "specialist", "best", any price, "yearly", "lifetime" (except voucher wording on terms), emojis.
- Premium is a monthly subscription. Free and Premium lists come only from app-facts (tiers.ts).
- Nations: UDA pages and the calculator are England 2026/27 (one line: Wales used UDAs until 31 March 2026; Scotland and Northern Ireland never did). Role, private, pay and tax pages speak to all four nations.
- Every content page: one H1; the answer in the first two sentences; a short FAQ (visible FAQ and FAQPage JSON-LD identical); "Last checked: <date>"; byline "Dr Kartik Datla, NHS dentist, GDC registered" linking to `/about/`; BreadcrumbList JSON-LD; 2–3 related links; App Store button.
- All text in the static HTML; nothing hidden until JS or animation runs.
- Clips: `<video autoplay muted loop playsinline>` with MP4 + WebM + poster, loaded and played only when on screen, paused off screen; `prefers-reduced-motion` shows the poster only, with a pause control on every clip.
- No analytics, no cookies, no third-party scripts, no Play Store link (store button renders only when its URL is set).
- Home page first view under ~1 MB transferred; Lighthouse mobile ≥ 95 for performance, accessibility, best practices, SEO on home, one feature page, one answer page, the calculator.
- Plain British English, sentence case headings.
- Go-live (push to `main`) only after every check in Task 10 passes; development on branch `redesign`.

## Review Focus

1. Calculator given impossible input (working days done > total, target 0, negative or blank numbers, done > target): shows a plain message and no NaN/Infinity anywhere, and the shareable link round-trips exactly. → tests in Task 3.
2. A crawler with JavaScript off fetches any page: the H1, answer, FAQ and figures are in the HTML. → `check-static-text` in Task 10.
3. Old URLs and the doctork.app forwards (`/uda-pulse/guide`, `/privacy`, `/nhs-contract-guide/`) still land on the right page after deploy. → redirect test in Task 10.
4. A contract figure edited in the app but not re-synced, or typed into a page: the build fails. → figure check in Task 2.
5. Reduced motion or a slow connection: no clip downloads until scrolled to, and with reduced motion none autoplays; the voice demo shows its static "Save this?" state. → component tests in Task 5.

---

### Task 1: Next.js shell in the website repo

**Files:**
- Move: every current top-level page and asset into `legacy/` (kept for reference, excluded from build): `index.html`, `guide/`, `nhs-contract-guide/`, `privacy-policy/`, `terms/`, `ai/`, `og-image.html`, `css/`.
- Keep in place and move into `public/`: `images/`, `media/clips/` (as `public/media/clips/`), `_redirects`, `.well-known/ai-plugin.json`.
- Create: `package.json`, `next.config.mjs`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs`, `app/layout.tsx`, `app/globals.css`, `components/site/Header.tsx`, `components/site/Footer.tsx`, `components/site/AppStoreButton.tsx`, `lib/site.ts`, `vitest.config.ts`, `tests/shell.test.ts`.
- Modify: `netlify.toml` (build `npm run build`, publish `out`, keep headers), `.gitignore` (`node_modules`, `.next`, `out`).

**Interfaces:**
- Produces: `lib/site.ts` exports `SITE = { name: 'UDA Pulse', url: 'https://udapulse.co.uk', appStoreUrl: 'https://apps.apple.com/gb/app/uda-pulse/id6757474721', playStoreUrl: null as string | null, author: { name: 'Dr Kartik Datla', role: 'NHS dentist, GDC registered', url: '/about/' } }`; `<AppStoreButton size?: 'lg' | 'md' />`; root layout with skip link, Header (UDA Pulse | Features | Guide | UDA answers | Download), Footer (Download, Guide, UDA answers, Privacy, Terms, "Made by Dr Kartik Datla, NHS dentist").

- [ ] **Step 1:** Create branch `redesign`. Move files as listed (`git mv`).
- [ ] **Step 2: Write the failing test** `tests/shell.test.ts`: after `next build`, `out/index.html` exists and contains `<a href="#main"`, the App Store URL from `SITE`, and `font-family` referencing Outfit; `out/_redirects` contains `/privacy  /privacy-policy/  301`.
- [ ] **Step 3:** Run `npx vitest run tests/shell.test.ts` — expect FAIL (no build).
- [ ] **Step 4:** Implement the shell: `next.config.mjs` with `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`; Tailwind theme colours named `ink`, `ink2`, `accent`, `ahead`, `behind`, `card`, `edge`, `bg1`, `bg2` with the Global Constraints values; Outfit via `next/font/google` with `display: 'swap'`; a placeholder home page with the H1 from the spec. `package.json` scripts: `build` = `npm run sync:check && next build && node scripts/postbuild.mjs` (sync:check and postbuild land in Tasks 2 and 4; until then `build` = `next build`), `test` = `vitest run`.
- [ ] **Step 5:** `npm run build && npx vitest run tests/shell.test.ts` — expect PASS.
- [ ] **Step 6:** Commit `feat: next.js shell for the redesign`.

### Task 2: Facts from the app, and the figure check

**Files:**
- Create: `scripts/sync-from-app.mjs`, `content/app-facts.json` (generated, committed), `lib/facts.ts`, `scripts/check-figures.mjs`, `tests/facts.test.ts`, `tests/check-figures.test.ts`.

**Interfaces:**
- Consumes: app repo at `../UDA Pulse` (read only): `src/constants/nhsContract.ts`, `src/types/index.ts` (`UDA_VALUES`, `UDA_VALUES_2026`), `src/engine/pace.ts`, `src/constants/bankHolidays.generated.ts`, `src/data/tiers.ts` (`FREE_TIER`, `PREMIUM_LINES`), `app.json` (`expo.version`, `expo.ios.buildNumber`), `src/screens/legal/PrivacyPolicyScreen.tsx` (`POLICY_LAST_UPDATED` and section text), `docs/research/2026-11-15-figures.md` (rows whose Status starts with "confirmed").
- Produces: `content/app-facts.json` with keys `syncedAt`, `app: { version, build }`, `contract: { urgentTotal, urgentFixed, urgentActivity, urgentPer10k, urgentRuleStart, bandUdas: Record<string, number>, pathways: [{ name, fee, start }] }`, `pace: { tolerancePct: 96, lowConfidenceDays: 10 }`, `bankHolidays: [{ name, date, regions }]`, `tiers: { free: string[], premium: { title, description }[] }`, `privacy: { lastUpdated, sections: [{ heading, paragraphs: string[] }] }`, `research: [{ section, item, value, year, source, sourceUrl }]`; also copies `pace.ts` to `lib/pace.ts` (type import of `ClawbackScope` replaced by `type ClawbackScope = 'whole_shortfall' | 'below_tolerance'`). `lib/facts.ts` exports `facts` (typed import of the JSON) and `money(n: number): string` ("£77.49").

- [ ] **Step 1: Write the failing tests** `tests/facts.test.ts`: `facts.contract.urgentTotal === 77.49`, `urgentFixed === 15`, `urgentActivity === 62.49`, `urgentPer10k === 11`; `facts.contract.bandUdas` has Band 1 = 1, 2a = 3, 2b = 5, 2c = 7, 3 = 12; `facts.pace.tolerancePct === 96`; `facts.tiers.premium.length === 13`; `facts.research.every(r => r.value && r.source)`; no research row contains "35.44" or "UNVERIFIED".
- [ ] **Step 2:** `npx vitest run tests/facts.test.ts` — expect FAIL.
- [ ] **Step 3:** Implement `scripts/sync-from-app.mjs` (`node scripts/sync-from-app.mjs [--app ../UDA\ Pulse]`): parse the TS sources with regex on the exported constant lines (they are simple literals), parse the research markdown tables, write the JSON sorted and pretty-printed, copy pace.ts as described. `npm run sync` runs it; `npm run sync:check` runs it into a temp file when the app repo exists and fails if it differs from the committed JSON ("app facts are stale: run npm run sync"), and passes silently when the app repo is absent (Netlify).
- [ ] **Step 4:** `npm run sync && npx vitest run tests/facts.test.ts` — expect PASS.
- [ ] **Step 5: Write the failing test** `tests/check-figures.test.ts`: `checkFigures(html)` from `scripts/check-figures.mjs` returns `[]` for HTML containing "£77.49" and "11 per £10,000"; returns one problem for "£75 per urgent course"; one for "£35.44"; and none for "£650" inside an element with `data-example` (worked examples are marked).
- [ ] **Step 6:** Implement `checkFigures(html: string): { figure: string, context: string }[]`: every `£` amount outside `[data-example]` must equal a value in app-facts (`contract`, `research`), else it is a problem. CLI form scans every `out/**/*.html`.
- [ ] **Step 7:** `npx vitest run` — PASS. Commit `feat: facts synced from the app and a figure check`.

### Task 3: Pace and the UDA calculator logic

**Files:**
- Create: `lib/calculator.ts`, `tests/pace.test.ts` (ported), `tests/calculator.test.ts`.

**Interfaces:**
- Consumes: `computePace(input: PaceInput): PaceResult` from `lib/pace.ts` (Task 2); `facts.bankHolidays`, `facts.pace`.
- Produces: `workingDaysBetween(startISO: string, endISO: string, weekdays: number[], region: 'england_wales'): number` (inclusive, bank holidays excluded); `contractYear(todayISO: string): { start: string; end: string }` (1 April–31 March); `type CalcInput = { target: number; done: number; daysDone: number; daysTotal: number; carried?: number; ratePounds?: number }`; `calculate(input: CalcInput): { ok: true; result: PaceResult } | { ok: false; message: string }` (tolerancePct 96, isFoundation false); `toQuery(input: CalcInput): string` and `fromQuery(q: string): Partial<CalcInput>`.

- [ ] **Step 1: Write the failing tests.** `tests/pace.test.ts`: copy every case from the app's `src/__tests__/enginePace.test.ts`, changing only the import path. `tests/calculator.test.ts`:
  - `workingDaysBetween('2026-04-01','2027-03-31',[1,2,3,4,5],'england_wales')` equals the count the app gives for that year (compute once from app-facts bank holidays in the test: weekdays in range minus England and Wales bank holidays on weekdays);
  - `contractYear('2026-12-07')` → `{ start: '2026-04-01', end: '2027-03-31' }`; `contractYear('2027-02-01')` → same; `contractYear('2027-04-02')` → 2027/28;
  - `calculate({target:5600, done:3974, daysDone:170, daysTotal:250})` → `ok` and `result.status === 'on_track'`;
  - Review Focus 1: `calculate({target:0,...})`, `daysDone > daysTotal`, negative `done`, `NaN` inputs each return `ok: false` with a message; `done > target` returns `ok` with status `on_track` and `requiredPerDay === 0`;
  - `fromQuery(toQuery(x))` deep-equals `x` for a full input and for one without optional fields; `fromQuery('target=abc')` returns `{}` for that key.
- [ ] **Step 2:** `npx vitest run tests/pace.test.ts tests/calculator.test.ts` — FAIL.
- [ ] **Step 3:** Implement `lib/calculator.ts` (rate converted to pence for `computePace`).
- [ ] **Step 4:** Run — PASS. Commit `feat: uda calculator logic, the app's pace rules`.

### Task 4: Page templates, structured data and generated files

**Files:**
- Create: `lib/content.ts`, `lib/jsonld.ts`, `components/page/ArticleLayout.tsx`, `components/page/Faq.tsx`, `components/page/Related.tsx`, `components/page/Byline.tsx`, `mdx-components.tsx`, `scripts/postbuild.mjs`, `app/sitemap.ts`, `app/robots.ts`, `tests/jsonld.test.ts`, `tests/content.test.ts`.

**Interfaces:**
- Produces: MDX frontmatter type `PageMeta = { title: string; description: string; h1: string; answer: string; lastChecked: string; faq: { q: string; a: string }[]; related: string[]; kind: 'answer' | 'guide' | 'feature' | 'role' | 'core'; howTo?: { name: string; steps: string[] } }`; `getPages(kind)`, `getPage(kind, slug)` in `lib/content.ts` reading `content/<kind>/<slug>.mdx`; `jsonLdFor(meta: PageMeta, path: string): object[]` returning BreadcrumbList always, FAQPage when `faq.length`, Article (author SITE.author, dateModified lastChecked) for answers, HowTo when `howTo`; `<ArticleLayout meta path>` renders H1, the `answer` as the first paragraph, children, Faq, Related, Byline, "Last checked", AppStoreButton, and one `<script type="application/ld+json">` per object. `postbuild.mjs` writes `out/llms.txt`, `out/ai/index.html`, `out/api/metadata.json`, `out/.well-known/ai-plugin.json` from `getPages` + facts, then runs `check-figures` and the banned-words check over `out/`.

- [ ] **Step 1: Write the failing tests.** `tests/jsonld.test.ts`: for a sample meta with two FAQs, `jsonLdFor` returns a FAQPage whose `mainEntity` questions and answers equal `meta.faq` exactly, an Article with `author.name === 'Dr Kartik Datla'` and `dateModified === meta.lastChecked`, a BreadcrumbList ending at the page; every object passes `JSON.parse(JSON.stringify(o))` and has `@context`. `tests/content.test.ts`: every MDX file under `content/` has all `PageMeta` fields, `answer` ≤ 2 sentences, `related` slugs all exist, no two pages share a title or description; banned-words list (Global Constraints) appears in no content file.
- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Implement the files. One sample answer page `content/answer/what-is-a-uda.mdx` to make the tests meaningful. Sitemap uses `lastChecked` as lastmod; robots keeps the current AI-crawler allowances and sitemap line.
- [ ] **Step 4:** `npm run build && npx vitest run` — PASS; `out/uda/what-is-a-uda/index.html` contains the H1, the answer paragraph and the FAQ text with JS disabled (plain file read). Commit `feat: page templates, structured data and generated files`.

### Task 5: Clips, voice demo and calculator components

**Files:**
- Create: `components/media/PhoneClip.tsx`, `components/media/VoiceDemo.tsx`, `components/media/voice-demo.css`, `components/calc/Calculator.tsx`, `tests/components.test.tsx` (Vitest + @testing-library/react + jsdom).

**Interfaces:**
- Consumes: `calculate`, `workingDaysBetween`, `contractYear`, `toQuery`, `fromQuery` (Task 3); clips at `/media/clips/<name>.{mp4,webm,jpg}`.
- Produces: `<PhoneClip name="01-log-band" label="…" />` (phone frame, poster always rendered, `<video preload="none">` with sources attached only once intersecting, paused when not; reduced motion: no video element, poster + label; visible pause/play button); `<VoiceDemo />` (markup and CSS from `tools/clips/voice-animation-reference.html`, the `.vo` block, background image `/media/clips/voice-bg.jpg` exported from `01-log-band.jpg`; text equivalent in a visually hidden paragraph; reduced motion shows the "Save this?" state); `<Calculator compact?: boolean />` (inputs per spec; "work it out from dates" toggle using `workingDaysBetween` with weekday checkboxes; result panel with UDAs a day, projected year end, status sentence for each `PaceStatus` and low-confidence wording "Too early to tell: fewer than 10 working days so far", money at risk when a rate is given; updates the URL query via `history.replaceState`; reads it on load).

- [ ] **Step 1: Write the failing tests:** PhoneClip with `matchMedia('(prefers-reduced-motion: reduce)')` true renders no `<video>` and renders the poster `<img>` with alt = label; with it false and no intersection, the video has no `<source>` children; VoiceDemo renders the hidden text "Someone says: two band 1s and a crown at 650. UDA Pulse shows: Save this? 2 × Band 1. Crown · £650 · paid in full."; Calculator given query `?target=5600&done=3974&daysDone=170&daysTotal=250` renders "on track" text and no "NaN"; typing `daysDone=300` with `daysTotal=250` shows the error message.
- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement. **Step 4:** Run — PASS. Commit `feat: clips, voice demo and calculator components`.

### Task 6: Home page

**Files:** Modify `app/page.tsx`; create `content/home.ts` (copy), `components/home/*.tsx` as needed.

- [ ] **Step 1:** Build the nine sections in the spec order ("Home page" section of the spec), using `PhoneClip 01-log-band` in the hero, `VoiceDemo` and `PhoneClip 03-paycheck` in the features grid, `Calculator compact`, tiers from facts, 8–10 FAQs each linking to an answer page, SoftwareApplication + FAQPage JSON-LD. The two "what it is" sentences: "UDA Pulse is an iPhone app that tracks your NHS UDAs, private income, pay and tax against your target, day by day. It was made by Dr Kartik Datla, an NHS dentist, for dentists, therapists and hygienists in NHS, mixed and private work."
- [ ] **Step 2:** `npm run build`; check `out/index.html` holds every section's heading and the two sentences; first-view transfer (HTML + CSS + JS + fonts + poster images, excluding clips) under 1 MB measured with `du` on the referenced files. Commit `feat: home page`.

### Task 7: Feature and role pages

**Files:** Create `content/feature/*.mdx` (7: `logging`, `pace-and-targets`, `pay-check`, `tax-estimate`, `private-work`, `more-than-one-practice`, `reports-and-records`), `content/role/*.mdx` (6: `associate-dentists`, `dental-therapists`, `dental-hygienists`, `locum-dentists`, `private-dentists`, `salaried-dentists`), `app/features/[slug]/page.tsx`, `app/for/[role]/page.tsx`, `app/features/page.tsx` (index).

- [ ] **Step 1:** Write each page from the app's Feature Guide (`../UDA Pulse/src/screens/FeatureGuideScreen.tsx`) and help articles (`src/data/helpContent.ts`), following Global Constraints; each feature page links to its guide chapter; clips: logging → `01-log-band` + `VoiceDemo` + `02-earlier-shared`; pay-check → `03-paycheck`; tax-estimate → `04-tax`; private-work → `05-private`; reports-and-records → `06-reports`. Role pages say which features matter to that role and, per the Nations rule, what applies outside England.
- [ ] **Step 2:** `npm run build && npm test` (content test covers frontmatter, related links, banned words). Commit `feat: feature and role pages`.

### Task 8: Guide chapters and search

**Files:** Create `content/guide/*.mdx` (12 chapters named in the spec), `app/guide/page.tsx` (index with search), `app/guide/[chapter]/page.tsx`, `components/guide/GuideSearch.tsx`, `scripts/build-search-index.mjs` (writes `public/guide-index.json`: `{ slug, title, headings, text }[]`, run in `prebuild`).

- [ ] **Step 1:** Write chapters from the app's help articles (same facts, web wording), each with `howTo` steps where it is a procedure. `/guide/` keeps its URL and becomes the index.
- [ ] **Step 2: Test** in `tests/search.test.ts`: searching "widget" returns the Home and widgets chapter first; "shared" returns shared courses; empty query returns all chapters. Implement GuideSearch as a small substring + token score over the JSON (no library). Run — PASS. Commit `feat: guide chapters and search`.

### Task 9: UDA answers, calculator page and core pages

**Files:** Create `content/answer/*.mdx` (the spec's list; the long NHS contract guide migrated from `legacy/nhs-contract-guide/index.html` into `content/answer/nhs-dental-contract-2026-27.mdx` and served at `/nhs-contract-guide/` via `app/nhs-contract-guide/page.tsx`), `app/uda/[slug]/page.tsx`, `app/uda/page.tsx`, `app/uda/calculator/page.tsx`, `app/download/page.tsx`, `app/about/page.tsx`, `app/privacy-policy/page.tsx` (rendered from `facts.privacy`), `app/terms/page.tsx` (text migrated from `legacy/terms/index.html`, unchanged wording).

- [ ] **Step 1:** Write each answer: H1 is the question; the answer in two sentences with figures from `facts` via MDX components (`<Fact k="contract.urgentTotal" />`); England framing per Nations; sources cited with the research `sourceUrl`; "How much is a UDA worth" explains how to find your own value (contract value ÷ UDA target), no national figure.
- [ ] **Step 2:** `npm run build && npm test` — figure check passes over all pages; `out/nhs-contract-guide/index.html` exists; privacy page text equals `facts.privacy` sections. Commit `feat: uda answers, calculator and core pages`.

### Task 10: Checks, preview and go-live

**Files:** Create `scripts/check-static-text.mjs`, `scripts/check-redirects.mjs`, `lighthouserc.json`.

- [ ] **Step 1:** `check-static-text`: for every page in the sitemap, the built HTML contains its H1 and answer text and, if it has FAQs, every question. `check-redirects`: against a URL argument, `/privacy` → 301 `/privacy-policy/`, `/uda-pulse/guide` → 301 `/guide`, every pre-redesign URL returns 200. Add both to `npm run check` with `linkinator out --recurse` and the figure/banned-word checks.
- [ ] **Step 2:** `npm run build && npm test && npm run check` — all pass. `npx lhci autorun` on the four pages in Global Constraints — all ≥ 95.
- [ ] **Step 3:** Push branch `redesign`; open the Netlify deploy preview; run `node scripts/check-redirects.mjs <preview-url>`; screenshot home, a feature page, an answer page, the calculator and the guide at 390 and 1280 wide (headless Chrome) and review them.
- [ ] **Step 4:** Merge `redesign` into `main` (fast-forward), push `main` with `git -c http.postBuffer=524288000 push`, wait for Netlify, run `check-redirects` and `check-static-text` against `https://udapulse.co.uk`, and confirm `https://doctork.app/uda-pulse/guide` still lands on the guide. Commit nothing further unless a check fails.
