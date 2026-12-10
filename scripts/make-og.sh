#!/bin/sh
# The 1200x630 social image: the hero mark on the site's navy, with the headline set in SF Pro
# (real type, never generated text). Usage: scripts/make-og.sh [hero-mark.png]
set -eu
cd "$(dirname "$0")/.."
MARK=${1:-assets/img/hero-mark.png}
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
magick -size 1200x630 radial-gradient:"#1a2840-#0b111b" -crop 1200x630+0+0 "$TMP/bg.png"
magick "$MARK" -resize 360x360 "$TMP/mark.png"
magick "$TMP/bg.png" "$TMP/mark.png" -geometry +70+135 -compose over -composite \
  -font SF-Pro-Display-Bold -pointsize 64 -fill "#e6ecf4" -annotate +470+270 "Your coding agents," \
  -annotate +470+346 "keeping watch." \
  -font SF-Pro-Display-Regular -pointsize 30 -fill "#93a2b7" -annotate +472+420 "Keelyard for Mac · keelyard.dev" \
  -depth 8 -strip assets/img/og.png
echo "wrote assets/img/og.png"
