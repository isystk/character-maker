#!/usr/bin/env bash
# キャラメーカー。引数なしで画面を開く。使い方: bash character_maker.sh [open | build | check]
set -euo pipefail
cd "$(dirname "$0")"
ESBUILD=./node_modules/.bin/esbuild
mkdir -p dist/site

build() {
  "$ESBUILD" src/editor/main.tsx --bundle --jsx=automatic --minify --log-level=warning \
    --define:process.env.NODE_ENV='"production"' --outfile=dist/site/main.js
  cp src/editor/index.html dist/site/index.html
}

case "${1:-open}" in
  build) build ;;
  open)
    build
    echo "http://127.0.0.1:${PORT:-8765}/ を開いてください（停止は Ctrl+C）"
    exec "$ESBUILD" --servedir=dist/site --serve="127.0.0.1:${PORT:-8765}"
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
