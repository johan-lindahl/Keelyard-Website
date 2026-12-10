# keelyard.dev

The public website for [Keelyard](https://keelyard.dev), served by GitHub Pages straight from the root of `main`. It's plain HTML, CSS and a little JavaScript, with no build step.

## Run it locally

```bash
python3 -m http.server 4173   # then open http://localhost:4173
```

## Tests

```bash
npm install                  # once: Playwright for the page tests
npx playwright install chromium
npm test                     # unit + repo guardrails (node --test)
npm run e2e                  # pages in headless Chromium
```

## Release day: switching the download on

Until the first notarized release exists, every download button reads **Coming soon**. When `v1` is published on this repo's GitHub Releases (with a `Keelyard.dmg` asset):

1. In `index.html`, `releases/index.html` and `404.html`, change `<html … data-release-state="soon">` to `data-release-state="released"`.
2. In `index.html`, set every `class="btn-download"` link's `href` to its `data-dmg` value:
   `https://github.com/johan-lindahl/Keelyard-Website/releases/latest/download/Keelyard.dmg`.
   The test suite fails if a released page still links anywhere else.
3. Run `npm test && npm run e2e`, then commit.

Once the Homebrew cask exists, flip `data-brew="off"` to `data-brew="on"` the same way. This shows the `brew install` line.

## Not ours: `appcast.xml`

`/appcast.xml` is Keelyard's Sparkle update feed. It is written and committed **only by the Keelyard release flow**. Never edit, move or redirect it, and don't add a build step that could touch it. `.nojekyll` keeps Pages from processing anything.

## Images

- Optimised images live in `assets/img/`.
- Originals (Codex output) stay out of git, in the ignored `.assets-src/` folder. Raw app screenshots land in `/Volumes/Projects/Keelyard-Website/assets-incoming/screens/`.
- How each image was made, including the exact Codex prompts, is in `docs/imagery.md`.
- How the app screenshots are made is in `docs/screenshots.md`.
