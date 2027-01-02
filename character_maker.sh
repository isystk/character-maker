#!/usr/bin/env bash
# キャラメーカー。引数なしで画面を開く。使い方: bash character_maker.sh [open | build | check]
set -euo pipefail
cd "$(dirname "$0")"
ESBUILD=./node_modules/.bin/esbuild
mkdir -p dist/site dist/cli

build() {
  "$ESBUILD" src/editor/main.tsx --bundle --jsx=automatic --minify --log-level=warning \
    --define:process.env.NODE_ENV='"production"' --outfile=dist/site/main.js
  cp src/editor/index.html dist/site/index.html
  "$ESBUILD" src/cli/index.tsx --bundle --platform=node --format=cjs --jsx=automatic --log-level=warning \
    --external:@resvg/resvg-js --outfile=dist/cli/index.js
}

case "${1:-open}" in
  build) build ;;
  open)
    build
    exec node dist/cli/index.js open
    ;;
  check)
    "$ESBUILD" src/check.tsx --bundle --platform=node --jsx=automatic --log-level=warning --outfile=dist/check.js
    node dist/check.js
    ;;
  *)
    echo "使い方: bash character_maker.sh [open | build | check]" >&2
    exit 1
    ;;
esac
