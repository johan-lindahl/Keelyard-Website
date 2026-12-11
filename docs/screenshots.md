# How the app screenshots are made

The site shows **real Keelyard screens**, taken from an isolated demo copy of the app running on invented data. They are never AI-drawn, never taken from Johan's own sessions, and never the HTML mockups (Johan, 2026-12-10). Remake them whenever the app's look changes.

## What runs

Everything lives in the **Keelyard** repo, because it has to stay in step with the app. The tracker stand-ins and the ticket sessions came in Keelyard commit 114bdb9 (on `main`). The path fixes the 1.2.1 shots needed, a131617 and 308fb06, were on the branch `worktree-distribution` on 2026-12-11; use that branch until they are on `main`.

| Piece | Path (Keelyard repo) | Job |
|---|---|---|
| Runbook | `scripts/demo-screenshots.sh [out-dir]` | Builds `KeelyardDemo.app` if missing, starts an isolated demo service, runs the three scripts below, and tears it all down on exit |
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

The terminal (or Claude Code session) that drives this needs macOS **Screen Recording** and **Accessibility** permission.

1. In the Keelyard repo, run `scripts/demo-screenshots.sh <out-dir>` (the default is `.build/demo-screens/`). For the website, use `/Volumes/Projects/Keelyard-Website/assets-incoming/screens/`, which is outside the repo.
2. The app opens in English (`-AppleLanguages (en)`) at 1180×720. Resize it to **1334×900 points** at (80,60):

   ```bash
   osascript -e 'tell application "System Events" to tell (first process whose unix id is PID)' \
     -e 'set size of window 1 to {1334, 900}' -e 'set position of window 1 to {80, 60}' -e 'end tell'
   ```

3. Widen the sidebar so session names fit: drag the divider from x≈590 to x≈720, then widen the Name column by dragging the header line between Name and Age from x≈312 to x≈420. Narrow Age and Context a little (x≈515→475 and x≈625→585, all at y=194) so the Worktree header fits.
4. Follow the prompts from `capture.sh`: set up each shot, then press Enter. Or drive the app yourself (below).
5. When the script exits, everything is torn down: the app, the tmux server, the service and the folder.

### Driving it from a script

System Events can resize the app and bring it to the front, but its AX `click`/`select` does **not** select tree rows, so use real mouse events. The helpers live in `scripts/screens/`. `stage.sh` compiles the Swift ones into `scripts/screens/bin/` (git-ignored) on first use:

- `click.swift x y`: a real left click (CGEvent). With the window at (80,60), the layout above and the Named tab, the tree rows are at about these points:
  - LEDG-147 ticket session, the hero (230,609)
  - LEDG-142, waiting in the queue (230,585)
  - Rounding error, stopped (230,633)
  - Fix flaky checkout test, needs input (230,771)
- `drag.swift x1 y1 x2 y2`: press, move, release. Use it for the sidebar divider.
- `move.swift x y`: hover without clicking.
- `winlist.swift <pid>`: prints `id layer w h` for the demo app's windows only. Capture with `screencapture -x -o -l<id>`. The menu bar menu is the layer-101 window. It appears after you `click menu bar item 1 of menu bar 2` of the demo process.
- `stage.sh <command> [args]`: front, size, click, drag, move, key, peek, shot, menu. It wraps the helpers above and finds the demo app's pid itself.

For the menu shot, switch to the Running tab (click 380,132) and select each of the seven running sessions for about a second: y = 285, 369, 423, 447, 531, 585 and 669. Sessions started by the demo's `keelyard new` belong to the CLI's own device until the window takes them, and until then the menu shows the Mac's real host name. Then run `stage.sh menu 02-menu`.

**Don't run it beside a full-screen app.** If another app is full screen on that display, the demo window stays inactive (grey window buttons): clicks focus it but select nothing, and resizing fails with "Invalid index". Leave full screen first.

Search runs when you press Return, and it only covers the selected session's project. With a ledger-api session selected, search for "API": 3 hits across planning, testing and user-stories.

The ticket shot: select a ledger-api session, press ⌘N, click the Ticket field (760,462), type "api" and click Search (973,462). Five LEDG tickets appear. The Project field shows the demo's temporary folder.

| File | Shot | Used on the site for |
|---|---|---|
| `01-hero.png` | main window, ticket session LEDG-147 working | the desk scene (`scripts/composite-scene.sh`) and a tree crop for *Every session, one tree* |
| `02-menu.png` | menu bar menu with running sessions | *Agents that outlive the window* |
| `03-needs-input.png` | session waiting for permission | *Know when it needs you* |
| `04-search.png` | full-text search for "API" in ledger-api | *Find anything* |
| `05-queues.png` | waiting session selected, Queues pane with one holder and one waiter | *Parallel without collisions* |
| `06-preview.png` | stopped session's summary, notes, last messages | *And the details* |
| `08-ticket.png` | new-session sheet with the Jira ticket list | *Start from the ticket* |
| `07-usage.png` | usage meter, cropped from the footer of any shot | *And the details* |

## Into the website

1. **Leak-check every image by eye.** An image may contain only the invented data. Reject any image that shows:
   - a real project or customer name;
   - a `/Users/<name>` path;
   - a real device name (the menu shows each session's device);
   - a Keelyard status note such as "Following session-explorer".
2. Crop each feature screen to the part its text is about, because a whole window is unreadable at page size. The crops used, in @2x pixels:

   | Crop | Geometry | From |
   |---|---|---|
   | tree | `1200x1440+0+0` | 01 |
   | needs-input | `2400x1460+0+0` | 03 |
   | search | `1200x560+0+0` | 04 |
   | queues | `2400x1200+0+400` | 05 |
   | preview | `1468x820+1200+120` | 06 |
   | usage | `370x110+2276+1690` | 06 |
   | ticket | `1116x800+776+500` | 08 |

3. Optimise each crop with `scripts/optimize-image.sh <crop> assets/img/screens/<name>-crop 1900`. Keep the full window as `assets/img/screens/<name>.png`, 2400 px wide, for the zoom link.
4. Re-run the desk-scene composite with `01-hero.png` (the command is in `docs/imagery.md`).
5. Swap the `.shot` sources in `index.html`: the crop goes in the `<picture>` and the full PNG in `a.zoom`. Then run `npm test && npm run e2e`.
