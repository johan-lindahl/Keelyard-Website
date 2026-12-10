#!/bin/sh
# Makes the site's icons from the real Keelyard app icon.
# The master PNG has an opaque white margin, so the icon body (824 px square at 100,100,
# the macOS icon grid) is cut out with a rounded mask, drawn at 4x for smooth edges.
# Usage: scripts/make-icons.sh [master.png]   (idempotent; writes into assets/img and the root)
set -eu
SRC=${1:-/Volumes/Projects/Keelyard/Packaging/KeelyardDev/keelyard-icon-1024.png}
cd "$(dirname "$0")/.."
OUT=assets/img
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT

magick -size 4096x4096 xc:black -fill white -draw "roundrectangle 400,400 3695,3695 740,740" \
  -resize 1024x1024 "$TMP/mask.png"
magick "$SRC" "$TMP/mask.png" -alpha off -compose CopyOpacity -composite -strip "$OUT/icon-1024.png"
magick "$OUT/icon-1024.png" -resize 512x512 -strip "$OUT/icon-512.png"

# Small sizes use the body alone (no margin) so the mark reads at 16-32 px.
magick "$OUT/icon-1024.png" -crop 824x824+100+100 +repage "$TMP/body.png"
magick "$TMP/body.png" -resize 32x32 -strip "$OUT/favicon-32.png"
magick "$TMP/body.png" -background "#0b111b" -alpha remove -resize 180x180 -strip "$OUT/apple-touch-icon.png"
magick "$TMP/body.png" -define icon:auto-resize=48,32,16 favicon.ico
echo "icons written"
