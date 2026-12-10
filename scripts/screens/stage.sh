#!/bin/bash
# Drive the demo app (KeelyardDemo.app) for screenshots. Only ever targets the demo app's own
# process and windows, never the real Keelyard. See docs/screenshots.md.
# Usage: scripts/screens/stage.sh <command> [args]
#   front | geom | size W H X Y | click X Y | drag X1 Y1 X2 Y2 | move X Y
#   key TEXT [modifier] | code KEYCODE | peek | shot NAME | menu NAME
# OUT (where shots go) and PEEK (where previews go) can be overridden from the environment.
set -eu
D="$(cd "$(dirname "$0")" && pwd)"; B="$D/bin"; mkdir -p "$B"
for t in click drag move; do [ -x "$B/$t" ] || swiftc -O "$D/$t.swift" -o "$B/$t"; done
APP_PID="$(pgrep -f 'KeelyardDemo.app/Contents/MacOS/keelyard-dev ' | head -1)"
[ -n "$APP_PID" ] || { echo "the demo app is not running" >&2; exit 1; }
OUT="${OUT:-/Volumes/Projects/Keelyard-Website/assets-incoming/screens}"
PEEK="${PEEK:-${TMPDIR:-/tmp}}"
proc="first process whose unix id is $APP_PID"

front() { osascript -e "tell application \"System Events\" to set frontmost of ($proc) to true"; sleep 0.4; }
win() { swift "$D/winlist.swift" "$APP_PID" | awk '$2 == 0 {print $1; exit}'; }
geom() { osascript -e "tell application \"System Events\" to tell ($proc) to get {position, size} of window 1"; }
size() { osascript -e "tell application \"System Events\" to tell ($proc)" -e "set size of window 1 to {$1, $2}" -e "set position of window 1 to {$3, $4}" -e "end tell"; }
click() { front; "$B/click" "$@"; sleep 1.2; }
drag() { front; "$B/drag" "$@"; sleep 1; }
move() { "$B/move" "$@"; sleep 1; }
key() {
  local using=""; [ $# -gt 1 ] && using=" using {$2}"
  osascript -e "tell application \"System Events\" to keystroke \"$1\"$using"; sleep 0.8
}
code() { osascript -e "tell application \"System Events\" to key code $1"; sleep 0.6; }
preview() { magick "$1" -resize 50% "$PEEK/peek-half.png" 2>/dev/null; echo "preview: $PEEK/peek-half.png"; }
peek() { screencapture -x -o -l"$(win)" "$PEEK/peek.png"; preview "$PEEK/peek.png"; }
shot() { mkdir -p "$OUT"; screencapture -x -o -l"$(win)" "$OUT/$1.png"; preview "$OUT/$1.png"; echo "saved $OUT/$1.png"; }

# menu NAME: open the demo app's menu bar menu, capture it, close it.
menu() {
  osascript -e "tell application \"System Events\" to tell ($proc) to click menu bar item 1 of menu bar 2" >/dev/null 2>&1 &
  sleep 2
  local id; id=$(swift "$D/winlist.swift" "$APP_PID" | awk '$2 == 101 {print $1; exit}')
  mkdir -p "$OUT"; screencapture -x -o -l"$id" "$OUT/$1.png"; preview "$OUT/$1.png"
  osascript -e 'tell application "System Events" to key code 53'; echo "saved $OUT/$1.png"
}

cmd=$1; shift; "$cmd" "$@"
