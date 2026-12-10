#!/bin/sh
# Asks Codex (its built-in imagegen skill) for images, and has it copy the results into <out-dir>.
# Usage: scripts/codex-image.sh <prompt-file> <out-dir> [reference.png ...]
# The prompts are kept in docs/imagery.md; originals stay outside the repo (assets-incoming/codex/).
set -eu
PROMPT_FILE=$1; OUT=$2; shift 2
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
IMAGES=""
for ref in "$@"; do IMAGES="$IMAGES -i $ref"; done
BRIEF="$(cat "$PROMPT_FILE")

Use your imagegen skill (the built-in image_gen tool). Reference images, if any, are attached: use them only as described above.
When done, copy every generated image you want to keep into $OUT with descriptive file names
(e.g. variant-1.png). Do not edit any other files. Reply with the list of files you wrote."
# shellcheck disable=SC2086
codex exec --skip-git-repo-check -s workspace-write -C "$OUT" $IMAGES -- "$BRIEF"
