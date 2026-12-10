# How the site's images are made

Every image on keelyard.dev can be remade from this page. Originals are kept out of git in `.assets-src/` (ignored). Only the optimised files in `assets/img/` are committed.

**The rule:** generated images may show scenes and the icon, **never Keelyard's interface**. App UI is always a real screenshot (see `docs/screenshots.md`), placed into scenes by `scripts/composite-scene.sh`.

## Codex

`scripts/codex-image.sh <prompt-file> <out-dir> [reference.png …]` runs `codex exec` with its built-in imagegen skill.

Run it **outside Claude Code's Bash sandbox**. Inside it, Codex's tool host can't start (`gRPC code-mode host timed out`) and no image is made.

| Image | Prompt | Reference | Chosen | Output |
|---|---|---|---|---|
| Hero mark | `docs/imagery/hero-mark.txt` | the real icon, `Keelyard/Packaging/KeelyardDev/keelyard-icon-1024.png` | `variant-2-deep-glass.png` (1254 px, transparent) | `assets/img/hero-mark.{avif,webp,png}` at 640 px |
| Desk scene | `docs/imagery/desk-scene.txt` | none | `keelyard-desk-matte-black.png` (1536×1024) | `assets/img/scene-desk.{avif,webp,jpg}` |

- **Hero mark:** checked by eye against the real icon. Three nested arcs plus the stem; no added shapes or text.
- **Desk scene:** the laptop screen is generated as flat grey, and the real window goes on top.

## Placing the app window on the desk scene

Screen corners in `keelyard-desk-matte-black.png` (TL, TR, BR, BL). They were measured by masking the grey screen and taking its extreme points. Each is pushed 2–8 px outward (bottom edge most) so no grey edge shows:

```
154,152 915,157 970,619 202,680
```

```bash
scripts/composite-scene.sh .assets-src/codex/desk-scene/keelyard-desk-matte-black.png \
  "154,152 915,157 970,619 202,680" <01-hero.png> .assets-src/scene-composite.png
scripts/optimize-image.sh .assets-src/scene-composite.png assets/img/scene-desk 1536
```

Until the real screenshots exist, `<01-hero.png>` is `assets/img/placeholder/window-16x10.svg`.

## From the real icon (no generation)

- `scripts/make-icons.sh` makes the favicons, touch icon and `icon-*.png`. It cuts the icon out of its opaque white margin.
- `scripts/make-og.sh` makes `og.png` (1200×630): the hero mark, with the headline set in SF Pro.
