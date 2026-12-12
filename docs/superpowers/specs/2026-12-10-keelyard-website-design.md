# keelyard.dev — the public website

**Status:** design, awaiting Johan's approval. Date: 2026-12-10.
**Related:** the release contract from the `distribution` session (2026-12-10), summarised under *Constraints*; the product spec `Keelyard/docs/superpowers/specs/2026-12-07-keelyard-architecture-design.md`.

## Intent

keelyard.dev is where **strangers** meet Keelyard for the first time (Johan, 2026-12-10). It has three jobs:

1. **Make the case.** A developer running Claude Code should see in seconds what Keelyard does for them: every session in one tree, agents that keep running when the window closes, a ping when one needs input, and search, worktrees and queues for parallel work.
2. **Show the real thing.** Screens are real app screens with invented demo data (Johan, 2026-12-10). AI imagery is used for atmosphere around them, never to invent UI.
3. **Get it installed and kept up to date.** A download that always points at the latest notarized DMG, and the Sparkle feed (`/appcast.xml`) the installed app polls.

Success: someone who lands cold understands the product, trusts it enough to download it, and nothing on the page differs from what they then see.

## Goals

- A landing page that feels like a polished native Mac product: dark, precise, with a little shimmer ("jazz it up", Johan).
- A release-notes page fed by the GitHub Releases the release flow publishes.
- A "coming soon" state until the first notarized release, and a one-line switch to "Download".
- Fast, accessible and readable without JavaScript.

## Non-goals

- A blog, docs site, newsletter or account system.
- Analytics or third-party trackers *(my call: no cookie banner and nothing to disclose; revisit if Johan wants numbers)*.
- Windows or Linux anything (the product rules them out).
- Writing or transforming `appcast.xml` in any way.

## Anti-goals

- **Invented UI.** If a generated image shows Keelyard's interface, those pixels must be a real screenshot. A stranger who installs it and sees something different has been misled.
- **Leaking real work.** No real project, session, customer name or user path may appear in any image or text.
- **A download button that depends on JavaScript or the GitHub API.**

## Constraints (from the distribution session; *P* = proposed, not yet decided by Johan)

- macOS 26+, Mac only. Apple silicon only for now (*P*); the page states the requirement in one place, so a later universal build changes one line.
- Developer ID signed (Snojken AB), notarized, not on the Mac App Store.
- Releases live on **this repo's** GitHub Releases, tagged `vX.Y.Z`, each with `Keelyard-<ver>.dmg` and the identical `Keelyard.dmg` (*P*). Download href: `https://github.com/johan-lindahl/Keelyard-Website/releases/latest/download/Keelyard.dmg`.
- `/appcast.xml` at the site root is owned and committed by the release flow. The site creates no file at that path and adds no build step or redirect touching it. `.nojekyll` at the root.
- Release notes: the GitHub Release body (markdown).
- Requirements to state: macOS 26, Claude Code installed. tmux is bundled.
- Coming, not claimed: the Homebrew cask (shown only once it exists). Codex shipped in 1.3.0; the iPhone app is not mentioned at all until work on it starts (Johan, 2026-12-12).
- The repo root is served as-is, so anything committed here is public, including this document *(my call: acceptable; nothing in it is secret)*.

## Approaches

1. **Hand-written static HTML/CSS with a little vanilla JS, served from `main` root (chosen, my call).** No build step, so nothing can disturb the release flow's committed `appcast.xml`, and Pages serves exactly what's in git. Two pages don't need a framework.
2. **A static-site generator (Astro / Eleventy) deployed by GitHub Actions.** Nicer templating and image pipelines, but it adds a build that must carry `appcast.xml` through untouched. The release flow would also commit to a branch that is then rebuilt, which is one more thing that can break update delivery.
3. **Jekyll (Pages' default).** Ruled out: the contract asks for `.nojekyll`, and Jekyll would process files we want served verbatim.

## Design

### Files

```
index.html            landing page
releases/index.html   release notes
404.html
.nojekyll  CNAME
assets/css/site.css
assets/js/site.js     progressive enhancement only
assets/img/…          optimised images (AVIF/WebP + PNG fallback), favicon set, og.png
appcast.xml           NOT ours: release flow only
```

Source images too big to serve (Codex originals, raw screenshots) are kept outside the served tree or not committed *(builder's call where)*.

### Landing page, top to bottom

1. **Hero.** The Keelyard mark as a large, luminous render (Codex) with a slow CSS shimmer, plus the headline and the one-liner. Primary action: **Download for Mac** (or **Coming soon**, see *Download states*). Under it in small type: "macOS 26 or later · Apple silicon · Notarized by Apple".
2. **The product shot.** The real main window (screenshot 01) in a photo-like scene: a Mac on a desk at dusk *(see Imagery)*.
3. **Feature sections.** Alternating copy and screen, each a real screenshot:
   - *Every session, one tree.* Projects → folders → sessions, with live states (working, idle, needs input) and unread markers.
   - *Agents that outlive the window.* They run in a background service: close the window, quit or even crash the app, and they keep working. Native terminals.
   - *Know when it needs you.* Needs-input highlighting, notifications, and the menu bar item listing running sessions.
   - *Find anything.* Full-text search across transcripts, summaries and usage.
   - *Parallel without collisions.* Worktrees per session, and shared-root queues that let parallel sessions take turns on one checkout.

   Screen per section *(my call)*:
   - *Every session, one tree*: a close crop of the tree from 01.
   - *Agents that outlive the window*: 02, the menu bar listing running sessions with no window open.
   - *Know when it needs you*: 03.
   - *Find anything*: 04.
   - *Parallel without collisions*: 05.
   - 06 (preview) and 07 (usage) go in a small "And the details" row of two under the sections.
4. **Coming next.** Removed (Johan, 2026-12-12). Codex shipped in 1.3.0, and the iPhone app is not advertised until work on it starts. A test fails if any page mentions the iPhone.
5. **Install.** The download button again, requirements (macOS 26, Claude Code), "updates itself" (Sparkle), and a Homebrew line that stays hidden until the cask exists.
6. **FAQ.** Why it's not on the Mac App Store (sandboxing would cripple the agents it runs), whether tmux is needed (no, it's bundled), what it reads (your local Claude Code sessions; nothing leaves your Mac) *(the last answer needs Johan's or the distribution session's confirmation before it ships)*.
7. **Footer.** © Johan Lindahl (Keelyard is a personal project, so the site names no company; Johan, 2026-12-11), a link to Release notes, and the GitHub Releases RSS (`/releases.atom`) as a "get notified" route.

### Visual direction *(my call; Johan asked for something creative)*

- **Palette from the icon:** a near-black navy background (≈ `#0c1118` → `#1c2230`) and the icon's blue gradient (≈ `#7ab8ff` → `#2f80e0`) as the only accent. Status colours appear only inside the real screenshots.
- **Motif:** the icon's nested arcs become faint, slowly drifting line work behind sections, like a hull's lines plan. Done in SVG/CSS, subtle, and turned off under `prefers-reduced-motion`.
- **Shimmer:** a soft light sweep across the hero mark and the primary button on load and hover. Nothing loops aggressively.
- **Type:** the system font stack (SF Pro on Macs, matching the app) at display sizes with tight tracking, plus SF Mono / ui-monospace for commands. No web fonts.
- **Screens:** shown at their real colours inside a subtle window frame with a deep shadow, and zoomable to full size on click.

### Imagery

- **Who makes what.** The website session (this work) runs Codex itself (`codex exec` with its built-in imagegen skill) and does any compositing. The build starts with placeholder frames at the screens' aspect ratios (16:10 window, the menu's own shape), and the real images are swapped in as they arrive.
- **How screens are made (Johan, 2026-12-10).** From the real app running as an isolated demo copy: a demo `keelyardd` with its own `--home`, state and tmux socket, plus a demo app bundle pointed at that socket, filled with generated demo data. The HTML mockups are not good enough. The process must be repeatable and documented in `docs/screenshots.md`, because the screens will be remade. The app-side switches (socket override, demo bundle, usage probe off) come from the distribution session; the demo data, runbook and capture are this work.
- **Screens.** The distribution session produces @2x PNGs of the real app with invented demo data (requested 2026-12-10): 01 hero window, 02 menu bar, 03 needs input, 04 search, 05 queues, 06 stopped-session preview, 07 usage. Before use, every image is checked by eye for leaked names or paths.
- **Codex (imagegen) produces:**
  - the hero mark: the icon redrawn large (≥2048 px, transparent) as a luminous glass-and-light object, keeping its exact shape;
  - one or two **scene photos** for the product shot (a Mac on a desk; later an iPhone Duo for "Coming next");
  - an **OG/social image** (1200×630).
- **The UI-fidelity rule:** if Codex re-renders a screenshot it was given and the UI changes, that image is rejected. In that case Codex makes the scene with a plain screen, and the real screenshot is perspective-composited onto it locally (ImageMagick).
- The favicon and touch icons are made from the real icon PNG, not generated.

### Download states

- **Coming soon (initial).** The buttons say "Coming soon" and link to the Install section, which offers the releases RSS.
- **Released.** Buttons are plain `<a href=".../releases/latest/download/Keelyard.dmg">` links.
- **The switch is one attribute in the HTML** (`data-release-state="soon|released"` on `<html>`, in `index.html` and `releases/index.html`). For v1 it's flipped by hand, in the same change as the first release, and documented in the repo README. The release flow edits only `appcast.xml`. The Homebrew line works the same way (`data-brew="off|on"`). It's static, so it works without JS *(my call: auto-detecting via the API would show a dead link to no-JS visitors before the first release)*.
- **Enhancement:** `site.js` asks the GitHub API for the latest release and adds "Version X.Y.Z · date" under the button. If that fails, nothing visible breaks.

### Release notes page

`site.js` fetches `/repos/johan-lindahl/Keelyard-Website/releases` and renders each release's markdown body. Without JS, or on failure, the page shows a link to the GitHub Releases page. The markdown renderer is a small sanitising one, vendored and not loaded from a CDN *(builder picks)*.

### Quality bar

- Lighthouse ≥ 95 on performance, accessibility and best practices.
- Images are lazy-loaded below the fold.
- Every screen has descriptive alt text.
- It works at 360 px wide.

## Open for Johan

- **The headline and one-liner.** Draft until you replace it *(the one-liner is the distribution session's wording, lightly cut)*:
  - Headline: **Your coding agents, keeping watch.** *(my draft)*
  - One-liner: "Keelyard keeps your coding agents running and organised: a native Mac app for Claude Code sessions, with Codex and iPhone coming."
- **Hosting release DMGs on this repo's Releases** (the distribution session's proposal). I'm building as if yes.
- **The privacy FAQ answer**, if Keelyard contacts anything besides GitHub for updates.

## Left to the builder

- Section copy beyond the headings, within the claims above.
- Exact spacing and type scale, and where image originals are kept.
- The choice of markdown renderer.
