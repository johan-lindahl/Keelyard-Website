# keelyard.dev Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the public keelyard.dev landing page, release-notes page and 404, with Codex-made imagery and real-app screen slots, served as-is by GitHub Pages.

**Architecture:** Hand-written static HTML and CSS at the repo root, with no build step. Two small ES modules (`release.mjs`, `markdown.mjs`) hold all the logic and are unit-tested with `node --test`. Pages are checked in headless Chromium through Playwright, with JS both on and off. Images are generated or converted locally into `assets/img/`; originals stay outside the repo.

**Tech Stack:** HTML, CSS, vanilla JS (ES modules); Node 26 `node:test`; `@playwright/test` (dev only); ImageMagick, `cwebp`, `avifenc`; Codex CLI (`codex exec`, built-in imagegen).

**Spec:** `docs/superpowers/specs/2026-12-10-keelyard-website-design.md`

## Global Constraints

- Mac only, "macOS 26 or later · Apple silicon · Notarized by Apple". The requirement appears in exactly one copy block per page, so a later universal build changes one line.
- The download href is exactly `https://github.com/johan-lindahl/Keelyard-Website/releases/latest/download/Keelyard.dmg`, and it never depends on JS.
- `/appcast.xml` belongs to the release flow. Never create, edit, redirect or reference it in a build step. `.nojekyll` and `CNAME` (`keelyard.dev`) stay at the root.
- `<html data-release-state="soon|released" data-brew="off|on">` on every page, initially `soon` / `off`.
- No analytics, no third-party requests except `api.github.com` from `site.js`, no web fonts, no CDNs.
- Headline: **Your coding agents, keeping watch.** One-liner: "Keelyard keeps your coding agents running and organised: a native Mac app for Claude Code sessions, with Codex and iPhone coming." (drafts until Johan replaces them).
- Codex and the iPhone app are labelled "coming", with no dates. The App Store badge gets space but no link. The Homebrew line is hidden while `data-brew="off"`.
- The FAQ ships without the privacy question until Johan confirms its answer.
- Generated images never contain invented Keelyard UI. No real project, customer or user name appears in any image or text.
- Palette ≈ `#0c1118` → `#1c2230` background and `#7ab8ff` → `#2f80e0` accent. System font stack and `ui-monospace`. All motion is off under `prefers-reduced-motion: reduce`.
- Lighthouse ≥ 95 on performance, accessibility and best practices. No horizontal overflow at 360 px.

## Review Focus

1. **JS disabled:** every download control still works (it says "Coming soon" and links to `#install`, or links to the DMG) and every section is readable. Tested in Task 4.
2. **GitHub API 403, rate-limited, offline or with zero releases:** there is no version line and no error text, and the buttons are untouched. On the releases page, the fallback link to GitHub Releases shows. Tested in Tasks 2 and 5.
3. **A release body containing raw HTML, `<script>`, `javascript:` links or images:** it is rendered inert, as escaped text, with only http(s) links kept. Tested in Task 3.
4. **A 360 px wide viewport with the long headline:** no horizontal scroll, and the buttons stay at least 44 px tall. Tested in Task 4.
5. **`prefers-reduced-motion: reduce`:** the shimmer and drifting lines stop (`animation-name: none`). Tested in Task 4.

---

### Task 1: Repo scaffold and guardrails

**Files:**
- Create: `.nojekyll`, `.gitignore` (`node_modules/`, `test-results/`, `playwright-report/`), `package.json`, `README.md`, `playwright.config.mjs`, `tests/repo.test.mjs`
- Keep: `CNAME`

**Interfaces:**
- Produces: `npm test` → `node --test tests/*.test.mjs`; `npm run e2e` → `playwright test`. The Playwright config serves the repo root with `python3 -m http.server 4173` as its `webServer`, at `baseURL` `http://localhost:4173`.

- [ ] **Step 1: Write `tests/repo.test.mjs`:**
  - `nojekyll exists`
  - `CNAME is exactly "keelyard.dev"` (trimmed)
  - `every *.html at root and in releases/ has data-release-state="soon|released" and data-brew` (regex on the `<html` tag)
  - `no file except README.md mentions appcast.xml`: walks tracked files except `docs/` and `appcast.xml` itself, so the release flow's later commit doesn't break it.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL, because `.nojekyll` and the HTML files are missing (the HTML test passes vacuously until Task 4, which is fine).
- [ ] **Step 3:** Add the files. `package.json` is `"private": true`, `"type": "module"`, devDependency `@playwright/test` (pin to the version matching the cached `chromium-1255`, or let `npx playwright install chromium` fetch it). `README.md` covers how to run the site locally, the tests, **how to flip `data-release-state` at the first release, and `data-brew` once the cask exists** (one attribute in `index.html`, `releases/index.html` and `404.html`), that `appcast.xml` is owned by the release flow, and where image originals live (`/Volumes/Projects/Keelyard-Website/assets-incoming/`).
- [ ] **Step 4:** Run `npm install && npm test`. Expected: PASS.
- [ ] **Step 5:** Commit `chore: scaffold static site, guardrail tests`.

### Task 2: Release info module

**Files:**
- Create: `assets/js/release.mjs`, `tests/release.test.mjs`

**Interfaces:**
- Produces:
  - `export const DMG_URL` (the exact URL from Global Constraints)
  - `export const RELEASES_API = "https://api.github.com/repos/johan-lindahl/Keelyard-Website/releases"`
  - `export function parseLatest(json: unknown): {version: string, date: Date} | null`: takes one release object; returns null for drafts, prereleases, missing `tag_name`, or a non-object.
  - `export function versionLine(info, locale = "en-GB"): string` → `"Version 1.2.0 · 10 December 2026"`; strips the leading `v`.
  - `export async function fetchLatest(fetchImpl = fetch): Promise<info | null>`: GETs `${RELEASES_API}/latest` with `Accept: application/vnd.github+json`. Any non-200, network error or parse error → `null`, never a throw. Timeout 4 s via `AbortSignal.timeout`.

- [ ] **Step 1: Write tests:**
  - `parseLatest({tag_name:"v1.2.0", published_at:"2026-12-10T09:00:00Z", draft:false, prerelease:false})` → version `"1.2.0"`
  - draft → null; prerelease → null; `{}` → null; `"x"` → null
  - `versionLine` → `"Version 1.2.0 · 10 December 2026"`
  - `fetchLatest` with fakes: a 200 → info; a 403 → null; a 404 (no releases yet) → null; a fake that throws → null; a fake that never resolves → null after the timeout (pass a 50 ms timeout through an optional second argument `{timeoutMs}`)
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: release info module`.

### Task 3: Safe markdown renderer

**Files:**
- Create: `assets/js/markdown.mjs`, `tests/markdown.test.mjs`

**Interfaces:**
- Produces: `export function renderMarkdown(src: string): string`. It returns HTML for: `#`–`###` headings (shifted down two levels, so `#` → `<h3>`), paragraphs, `-`/`*` lists, `**bold**`, `*em*`, `` `code` ``, fenced code blocks and `[text](url)` links. Everything else is escaped text. Links get `rel="noopener"` and are kept only for `http:`/`https:` URLs; any other link becomes plain text. Images (`![...]`) render as their link. Written in-house with no dependency *(the spec left the renderer to the builder; GitHub release bodies need only this subset)*.

- [ ] **Step 1: Write tests:**
  - `<script>alert(1)</script>` → contains `&lt;script&gt;` and no `<script`
  - `[x](javascript:alert(1))` → no `href`, and contains `x`
  - `[x](https://a.b)` → `<a href="https://a.b" rel="noopener">x</a>`
  - `# Title` → `<h3>Title</h3>`
  - a list of 2 items → `<ul><li>…</li><li>…</li></ul>`
  - a fenced block keeps `<` escaped inside `<pre><code>`
  - `"` inside an href is escaped
  - `<img src=x onerror=…>` → escaped
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement: escape first, then apply inline rules to the escaped text.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: sanitising markdown renderer for release notes`.

### Task 4: Design system and landing page (placeholder images)

**Files:**
- Create: `index.html`, `assets/css/site.css`, `assets/js/site.js`, `assets/img/placeholder/` (generated grey frames: `window-16x10.svg`, `menu.svg`), `tests/e2e/landing.spec.mjs`

**Interfaces:**
- Consumes: `DMG_URL`, `fetchLatest`, `versionLine` from Task 2.
- Produces:
  - CSS custom properties `--bg-0 --bg-1 --accent-0 --accent-1 --text --muted --radius`
  - classes `.btn-download` (every download control), `.shot` (framed screenshot, `<figure>` with `<img>` and `<figcaption>`), `.motif` (SVG line work), `.shimmer`
  - `[data-version-line]` (an empty element after each download button, filled by JS)
  - `site.js`, loaded as `<script type="module">`: when `data-release-state="released"`, it calls `fetchLatest()` and fills every `[data-version-line]`; otherwise it does nothing.

Page structure, in order, as the spec's *Landing page* section: `#top` hero, `#product` product shot, `#features` (five sections with the screen mapping from the spec, then "And the details" with 06 and 07), `#next`, `#install`, `#faq`, footer.

Download control markup, written once per button:
```html
<a class="btn-download" href="#install" data-dmg="https://github.com/johan-lindahl/Keelyard-Website/releases/latest/download/Keelyard.dmg">
  <span class="when-soon">Coming soon</span><span class="when-released">Download for Mac</span>
</a>
```
- While `soon`, the href stays `#install`, and the Install section shows the releases RSS (`https://github.com/johan-lindahl/Keelyard-Website/releases.atom`).
- At the flip (README step), the person flipping also changes these hrefs to the DMG URL. A `released` page must therefore have the DMG URL in its static HTML; the test below enforces that.
- CSS shows `.when-soon`/`.when-released` from `html[data-release-state]`.
- `[data-brew="off"] .brew { display: none }`.

The hero mark uses `assets/img/icon-1024.png` (a copy of the real icon) until Task 7 supplies the Codex render.

- [ ] **Step 1: Write `tests/e2e/landing.spec.mjs` (Playwright):**
  - `no-JS: every .btn-download is visible, reads "Coming soon", and has href "#install"` (context with `javaScriptEnabled: false`)
  - `released state: a copy of index.html with data-release-state="released" must have every .btn-download href === DMG_URL, else fail`: implement as a check that reads the file, and if its state is `released`, asserts the hrefs. Also test a fixture `tests/fixtures/released.html` built from the same markup.
  - `360px: document.documentElement.scrollWidth <= 360, and every .btn-download is at least 44px tall`
  - `reduced motion: with reducedMotion: "reduce", the computed animation-name of .shimmer and .motif is "none"`
  - `every img has non-empty alt; every .shot has a figcaption`
  - `brew line hidden while data-brew="off"`
  - `no request leaves localhost except api.github.com` (route all requests and record their hosts)
  - `headline text equals "Your coding agents, keeping watch."`
- [ ] **Step 2:** Run `npm run e2e`. Expected: FAIL (no index.html).
- [ ] **Step 3:** Build `site.css`:
  - tokens
  - a fluid type scale with `clamp()`
  - dark sections
  - `.motif`: an inline SVG of nested arcs echoing the icon, at stroke-opacity ~0.08, with a slow `translate` drift
  - `.shimmer`: a `linear-gradient` mask sweep, run on load and on hover
  - a `@media (prefers-reduced-motion: reduce)` block that sets `animation: none`
  - `.shot` frames: 12 px radius, a 1 px border at rgba(255,255,255,.08), and a deep shadow
- [ ] **Step 4:** Build `index.html` with the copy:
  - only the claims the spec lists (features that exist today; Codex and iPhone as "coming")
  - requirements in one block: "macOS 26 or later · Apple silicon · Notarized by Apple", "Requires Claude Code", "tmux is built in"
  - FAQ: the Mac App Store question and the tmux question; no privacy item
  - footer: © 2026 Snojken AB, Release notes, RSS
  - `<meta>` description, Open Graph and Twitter tags pointing at `/assets/img/og.png` (the file arrives in Task 7)
- [ ] **Step 5:** Build `site.js`.
- [ ] **Step 6:** Run `npm test && npm run e2e`. Expected: PASS.
- [ ] **Step 7:** Take Playwright screenshots at 1440 and 390 wide into `test-results/`, look at them, and fix anything that looks off.
- [ ] **Step 8:** Commit `feat: landing page and design system with placeholder screens`.

### Task 5: Release notes page and 404

**Files:**
- Create: `releases/index.html`, `assets/js/releases.js`, `404.html`, `tests/e2e/releases.spec.mjs`

**Interfaces:**
- Consumes: `RELEASES_API`, `renderMarkdown`.
- Produces:
  - `releases/index.html` has a `<noscript>`-independent fallback, `<p class="fallback">Release notes live on <a href="https://github.com/johan-lindahl/Keelyard-Website/releases">GitHub Releases</a>.</p>`, which stays visible until JS renders at least one release.
  - Each release renders as `<article class="release"><h2>v1.2.0</h2><time datetime=…>…</time>…body…</article>`.
  - Drafts and prereleases are skipped.
  - `404.html` reuses the header and footer and offers a "Back to keelyard.dev" link.

- [ ] **Step 1: Write tests** (Playwright, routing `api.github.com`):
  - `200 with two releases → two article.release, fallback hidden`
  - `403 → fallback visible, no article`
  - `[] (no releases yet) → fallback visible`
  - `body containing <script> → no script element inside .release`
  - `no-JS → fallback visible`
  - `404.html links back to /`
- [ ] **Step 2:** Run `npm run e2e`. Expected: FAIL.
- [ ] **Step 3:** Implement. The fetch has a 4 s timeout, and any failure leaves the fallback in place.
- [ ] **Step 4:** Run `npm run e2e`. Expected: PASS. Also run `npm test`; repo.test now sees all three HTML files.
- [ ] **Step 5:** Commit `feat: release notes page and 404`.

### Task 6: Icons and social image from the real icon

**Files:**
- Create: `scripts/make-icons.sh`, `assets/img/icon-1024.png`, `favicon.ico`, `assets/img/favicon-32.png`, `assets/img/apple-touch-icon.png` (180), `assets/img/icon-512.png`; link tags in all three pages
- Test: extend `tests/repo.test.mjs` with `icon files exist` and `every page links favicon and apple-touch-icon`

- [ ] **Step 1:** Add the failing tests.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Write `scripts/make-icons.sh`. It takes the source PNG as `$1` (default `/Volumes/Projects/Keelyard/Packaging/KeelyardDev/keelyard-icon-1024.png`) and uses `magick` to resize and build the `.ico` (16, 32, 48). It is idempotent. Run it, then add the `<link>` tags.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: favicons and touch icons from the real app icon`.

### Task 7: Codex imagery

**Files:**
- Create: `scripts/codex-image.sh`, `scripts/optimize-image.sh`, `assets/img/hero-mark.{avif,webp,png}`, `assets/img/scene-desk.{avif,webp,jpg}`, `assets/img/og.png`, `docs/imagery.md`
- Originals: `/Volumes/Projects/Keelyard-Website/assets-incoming/codex/`

**Interfaces:**
- Produces:
  - `scripts/codex-image.sh <prompt-file> <out-dir> [reference.png…]` runs `codex exec --skip-git-repo-check -C <out-dir> "<prompt, telling it to use the imagegen skill, attach the references with view_image, and copy the chosen output into <out-dir>>"`. With references it uses `codex exec -i <ref>` if the CLI supports image inputs; check `codex exec --help`.
  - `scripts/optimize-image.sh <in> <out-base> <width>` writes `<out-base>.avif` (avifenc, q≈60), `.webp` (cwebp, q 82) and a png/jpg fallback at `<width>` px.
  - `docs/imagery.md` stores each final prompt verbatim, so the images can be remade.

- [ ] **Step 1: Hero mark.**
  - Prompt: the icon as a luminous glass object, *keeping its exact shape*: the nested U arcs and the stem, with blue light inside, a soft light sweep, and a subtle reflection. Transparent background, 2048 px. Reference: the real icon PNG.
  - Generate 3 variants and pick the one whose silhouette matches the icon when overlaid. Check with `magick compare` against the real icon's alpha at the same size; reject a visible shape drift.
- [ ] **Step 2: Desk scene.**
  - Prompt: a photoreal premium desk at dusk; a MacBook Pro / Studio Display seen slightly from the side, with the screen **plain mid-grey** (to be replaced); a cool blue rim light matching `#2f80e0`; no logos, no text, no people.
  - 2400×1500.
- [ ] **Step 3: Composite** the hero screenshot onto the scene's screen.
  - Read the four screen-corner coordinates (look at the image).
  - `magick scene.png \( screen.png -distort Perspective '<src corners> <dst corners>' \) -compose over -composite`, then add a faint glass reflection.
  - Until the real screen 01 exists, composite `assets/img/placeholder/window-16x10.svg`, and keep the command in `docs/imagery.md` so a re-run is one line.
- [ ] **Step 4: OG image (1200×630).** The hero mark on the palette background, with the headline set in the system font through `magick -font "SF-Pro-Display-Semibold"` (no generated text).
- [ ] **Step 5:** Optimise everything into `assets/img/` and wire it into `index.html` with `<picture>`: the hero mark in the hero, the scene in `#product`, `loading="lazy"` below the fold.
- [ ] **Step 6:** Run `npm test && npm run e2e`. Expected: PASS. Take screenshots and look at them.
- [ ] **Step 7:** Commit `feat: Codex hero mark, desk scene and OG image`.

### Task 8: Real screens and final verification

**Depends on:** the screenshot pipeline (a separate plan, written once the distribution session confirms the demo-copy switches; see the spec's *How screens are made*). Until then this task runs with placeholders and stops before Step 2.

**Files:**
- Create: `assets/img/screens/0N-*.{avif,webp,png}`
- Modify: `index.html` (the `.shot` sources), the composite from Task 7 Step 3

- [ ] **Step 1: Leak check.** Open every incoming PNG and look for real names, paths, "Ecomero", "Snojken" (outside the © line) or customer names. Reject the batch if any appear.
- [ ] **Step 2:** Optimise the screens (`optimize-image.sh`, 2× width ≤ 2400). Swap them into the `.shot` elements and re-run the Task 7 composite with 01.
- [ ] **Step 3:** Run `npm test && npm run e2e`. Expected: PASS.
- [ ] **Step 4:** Run Lighthouse: `npx lighthouse http://localhost:4173 --only-categories=performance,accessibility,best-practices --chrome-flags=--headless --quiet --output=json`. Expected: each score ≥ 0.95. Fix and re-run if not.
- [ ] **Step 5:** Commit `feat: real app screens`.
