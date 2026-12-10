#!/bin/sh
# Writes web versions of one image: <out-base>.avif, .webp and a fallback (.png when the source
# has transparency, else .jpg), each <width> px wide.
# Usage: scripts/optimize-image.sh <in> <out-base> <width>
set -eu
IN=$1; BASE=$2; WIDTH=$3
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
magick "$IN" -resize "${WIDTH}x>" -strip "$TMP/src.png"
if [ "$(magick identify -format '%[opaque]' "$TMP/src.png")" = "False" ]; then
  magick "$TMP/src.png" -define png:compression-level=9 "$BASE.png"
else
  magick "$TMP/src.png" -quality 84 -sampling-factor 4:2:0 -interlace JPEG "$BASE.jpg"
fi
cwebp -quiet -q 82 -alpha_q 90 "$TMP/src.png" -o "$BASE.webp"
avifenc --jobs all -q 60 --qalpha 80 -s 6 "$TMP/src.png" "$BASE.avif" >/dev/null
ls -la "$BASE".*
