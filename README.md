# character-maker

解説動画に使うキャラクターを、ブラウザで組み合わせて作るツールです。キャラは React の SVG で描くので、同じ部品を Remotion の動画でもそのまま動かせます。

## 主な機能

- 人物を選ぶ: 男の子、女の子、成人男性・女性、老人男性・女性、うさぎ、ねこ
- 見た目を変える: 人は肌、髪型、眼鏡、体型、服と色。動物は肌の色
- 向き（正面・斜め）、ポーズ8種類、表情8種類、左右反転、全身と顔のアップ
- 持ち物（フリップ、お金、書類）と漫符（！、？、汗、怒り）。フリップの文字は自由に入力できる
- まばたき、口パク、呼吸の動き
- PNG（背景が透明）の保存と、設定（JSON）の保存・読み込み

## 見本

| 人 | うさぎ・ねこ |
|---|---|
| ![人の見本](docs/humans.png) | ![動物の見本](docs/animals.png) |

## 必要なもの

- Node.js 22
- make

## 使い方（npm から）

Node.js 22 以上が必要です。版は固定して使います。

```bash
npx -y @isystk/character-maker@1.0.0 open                        # http://127.0.0.1:8765/ で画面を開く
npx -y @isystk/character-maker@1.0.0 list                        # 指定できる値を表示する
npx -y @isystk/character-maker@1.0.0 render 設定.json 出力フォルダ  # PNG を書き出す（--height で高さを変更、既定 2048）
```

`open` のポートは `--port` か環境変数 `PORT` で変更できます。

## 開発

```bash
make init   # 依存を入れる
make up     # http://127.0.0.1:8765/ で画面を開く
```

## 開発コマンド

```bash
make check    # 描画の検査と型検査
make build    # 画面を dist/site にビルド
make sheets   # 確認用の一覧画像を out/ に書き出す
make talk     # 会話シーンの見本動画を out/talk.mp4 に書き出す
make clean    # dist と out を消す
```

## 構成

| パス | 内容 |
|---|---|
| `src/v2/` | キャラの描画（人、動物、ポーズ、動き） |
| `src/recipe.ts` | 組み合わせの選択肢と色 |
| `src/editor/` | ブラウザの画面 |
| `src/cli/` | コマンド（list・render・open） |
| `src/scene/` | 場面の見本 |
| `src/check.tsx` | 描画の検査 |

## 利用している Remotion のライセンス

[Remotion](https://github.com/remotion-dev/remotion) は、利用する組織の規模によって有料ライセンスが必要です。利用前に公式の条件を確認してください。
