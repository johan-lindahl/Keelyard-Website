# How the app screenshots are made

The site shows **real Keelyard screens**, taken from an isolated demo copy of the app running on invented data. They are never AI-drawn, never taken from Johan's own sessions, and never the HTML mockups (Johan, 2026-12-10). Remake them whenever the app's look changes.

## What runs

Everything lives in the **Keelyard** repo, because it has to stay in step with the app:

| Piece | Path (Keelyard repo) | Job |
|---|---|---|
| Runbook | `scripts/demo-screenshots.sh` | Builds `KeelyardDemo.app` if missing, starts an isolated demo service, runs the three scripts below, and tears it all down on exit |
| Demo bundle | `scripts/build-dev-app.sh --demo` → `.build/KeelyardDemo.app` | Bundle id `dev.keelyard.demo`, named "Keelyard". It refuses to start without `-KeelyardSocket`, has no LaunchAgent and never registers with launchd |
| Stand-in agent | `scripts/demo/agent.sh` | Set as the demo's `claude` program. It draws a Claude-Code-style screen, fires the real hooks and moves through its scenario's states. Summaries and usage come from the test fake agent, with canned answers |
| Demo data | `scripts/demo/generate.sh <home> <socket> <cli>` | Invented projects (`orbit-web`, `ledger-api`, `tidepool-ios`, `infra`), 7 past sessions, 6 live ones, a shared checkout with a queue, notes and summaries |
| Capture | `scripts/demo/capture.sh <out-dir>` | Guided: says what to set up for each shot, then captures only the demo app's own windows at @2x with `screencapture -o -l<id>` |

## Isolation (why it's safe on a working Mac)

- The demo service runs with its own `--home`, `--state`, `--socket` and `--tmux-socket`, plus its own `TMUX_TMPDIR`, all under a fresh `/tmp/kyd-XXXXXX`.
- Hooks, transcripts and deletes all follow that home. The real `~/.claude`, the real service and your own tmux servers are never touched.
- The runbook checks that agents get the demo HOME, and aborts if they don't.
- Usage readings come from the fake agent, so your Claude account is never contacted.
- The demo app has its own bundle id, so its notifications and login item are separate from the real Keelyard. You will see a second menu bar item while it runs.

## Steps

1. In the Keelyard repo: `scripts/demo-screenshots.sh`.
2. Follow the prompts from `capture.sh`:
   - Use a window of about 1440×900 points and the dark appearance.
   - For each shot, set up what it asks, then press Enter.
3. The PNGs land in `.build/demo-screens/`, with a README of what each shows.
4. When the script exits, everything is torn down: the app, the tmux server, the service and the folder.

| File | Shot | Used on the site for |
|---|---|---|
| `01-hero.png` | main window, OAuth session working | the desk scene (`scripts/composite-scene.sh`) and a tree crop for *Every session, one tree* |
| `02-menu.png` | menu bar menu with running sessions | *Agents that outlive the window* |
| `03-needs-input.png` | session waiting for permission | *Know when it needs you* |
| `04-search.png` | full-text search for "invoice" | *Find anything* |
| `05-queues.png` | Queues pane, one holder and one waiter | *Parallel without collisions* |
| `06-preview.png` | stopped session's summary, notes, last messages | *And the details* |
| `07-usage.png` | usage footer | *And the details* |

## Into the website

1. **Leak check, by eye, every image.** No real project or customer names, no `/Users/<name>`, nothing but the invented data. Reject the whole batch if anything slips through.
2. Optimise each image:

   ```bash
   scripts/optimize-image.sh <png> assets/img/screens/<name> 2400
   ```

3. Re-run the desk-scene composite with `01-hero.png` (the command is in `docs/imagery.md`).
4. Swap the `.shot` sources in `index.html`, then run `npm test && npm run e2e`.
