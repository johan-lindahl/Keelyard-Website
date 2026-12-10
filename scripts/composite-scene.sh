#!/bin/sh
# Places a real app screenshot onto the laptop screen in a Codex desk scene.
# Usage: scripts/composite-scene.sh <scene.png> "<TLx,TLy TRx,TRy BRx,BRy BLx,BLy>" <window.png|svg> <out.png>
# The window is set on a quiet desktop (the site's navy) at 16:10, then perspective-mapped
# onto the four screen corners, with a faint glass sheen. Corners per scene are in docs/imagery.md.
set -eu
SCENE=$1; CORNERS=$2; WINDOW=$3; OUT=$4
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
W=2560; H=1600

# The desktop: a dark gradient with the window centred at 90% width.
magick -size ${W}x${H} gradient:"#1c2638-#0b111b" "$TMP/desk.png"
magick -background none -density 192 "$WINDOW" -resize $((W * 90 / 100))x$((H * 88 / 100)) "$TMP/win.png"
magick "$TMP/desk.png" "$TMP/win.png" -gravity center -compose over -composite "$TMP/flat.png"
# A faint diagonal glass sheen across the top-left of the screen.
magick -size ${W}x${H} -define gradient:direction=SouthEast gradient:"rgba(255,255,255,0.07)-rgba(255,255,255,0)" "$TMP/sheen.png"
magick "$TMP/flat.png" "$TMP/sheen.png" -compose screen -composite "$TMP/screen.png"

set -- $CORNERS
SIZE=$(magick identify -format "%wx%h" "$SCENE")
magick "$SCENE" \
  \( "$TMP/screen.png" -alpha set -virtual-pixel transparent \
     -define distort:viewport="$SIZE+0+0" \
     -distort Perspective "0,0 $1  $W,0 $2  $W,$H $3  0,$H $4" \) \
  -compose over -composite "$OUT"
echo "wrote $OUT"
