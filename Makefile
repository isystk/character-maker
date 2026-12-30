SHELL := /bin/bash
PORT ?= 8765
REMOTION = npx remotion
ENTRY = src/sample-entry.tsx

# デフォルトタスク
.DEFAULT_GOAL := help

.PHONY: help
help: ## ヘルプを表示します。
	@echo "Available commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "} {printf "  make %-10s %s\n", $$1, $$2}'

.PHONY: init
init: ## 依存を入れ直します。
	rm -rf node_modules dist out
	npm ci

.PHONY: up
up: ## 画面を配信します（http://127.0.0.1:8765/、PORT=番号で変更）。停止は Ctrl+C。
	PORT=$(PORT) bash character_maker.sh open

.PHONY: build
build: ## 画面を dist/site にビルドします。
	bash character_maker.sh build

.PHONY: check
check: ## 描画の検査と型検査を実行します。
	npm run check

.PHONY: sheets
sheets: ## 確認用の一覧画像を out/ に書き出します。
	$(REMOTION) still $(ENTRY) CharacterV2 out/humans.png
	$(REMOTION) still $(ENTRY) AnimalSheet out/animals.png

.PHONY: talk
talk: ## 会話シーンの見本動画を out/talk.mp4 に書き出します。
	$(REMOTION) render $(ENTRY) TalkScene out/talk.mp4

.PHONY: clean
clean: ## ビルドと書き出しの結果を消します。
	rm -rf dist out
