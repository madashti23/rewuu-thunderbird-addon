#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="rewuu-feedback-forms"
VERSION="$(node -p "require('$ROOT/manifest.json').version")"
STAGE="$ROOT/dist/stage"
OUT="$ROOT/dist/${NAME}-${VERSION}.xpi"

rm -rf "$STAGE"
mkdir -p "$STAGE" "$ROOT/dist"
cp "$ROOT/manifest.json" "$STAGE/"
cp "$ROOT/LICENSE" "$STAGE/"
cp "$ROOT/README.md" "$STAGE/"
cp -R "$ROOT/src" "$STAGE/src"
cp -R "$ROOT/icons" "$STAGE/icons"
find "$STAGE" -name '.DS_Store' -delete

rm -f "$OUT"
( cd "$STAGE" && zip -X -q -r "$OUT" . )
echo "Built $OUT"
unzip -l "$OUT"
