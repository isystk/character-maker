/** 人物の設定。値は文字列だけなので、そのまま JSON で保存できる */

/** color は面の色、shade は同じ面の影と境目の色 */
export type Paint = { label: string; color: string; shade: string };

const paints = <K extends string>(v: Record<K, Paint>) => v;

const SKIN = paints({
  light: { label: "明るい", color: "#ffd9b8", shade: "#efb590" },
  medium: { label: "ふつう", color: "#f4c39a", shade: "#dca27a" },
  tan: { label: "日焼け", color: "#d9a071", shade: "#bd8357" },
  dark: { label: "濃い", color: "#a86f4b", shade: "#8c5737" },
});

const HAIR_COLOR = paints({
  black: { label: "黒", color: "#2a2730", shade: "#17151b" },
  darkBrown: { label: "こげ茶", color: "#4f3326", shade: "#362118" },
  brown: { label: "茶", color: "#83532f", shade: "#5f3b20" },
  blond: { label: "金", color: "#dcab5c", shade: "#a87b35" },
  ash: { label: "灰", color: "#8f8884", shade: "#6b6561" },
  white: { label: "白髪", color: "#d5d2ce", shade: "#918d89" },
});

const TOP_COLOR = paints({
  navy: { label: "紺", color: "#2f4070", shade: "#222f56" },
  green: { label: "緑", color: "#5b8263", shade: "#46664d" },
  beige: { label: "ベージュ", color: "#d8c3a0", shade: "#bba27a" },
  red: { label: "赤", color: "#c25b62", shade: "#9e434b" },
  gray: { label: "グレー", color: "#8d919c", shade: "#6f737f" },
});

const BOTTOM_COLOR = paints({
  charcoal: { label: "墨", color: "#4a4752", shade: "#35323c" },
  navy: { label: "紺", color: "#38456b", shade: "#27314f" },
  khaki: { label: "カーキ", color: "#8f7f5e", shade: "#716346" },
  brown: { label: "茶", color: "#73503e", shade: "#573a2c" },
});

/** 動物の体の色。shade は輪郭線、feature は閉じた目、まゆ、ひげの色 */
const fur = <K extends string>(v: Record<K, Paint & Record<"inner" | "belly" | "cheek" | "feature", string>>) => v;

const FUR = fur({
  pink: { label: "桃", color: "#fbcfdc", shade: "#8a5058", inner: "#f79ab4", belly: "#fde8ee", cheek: "#f7819f", feature: "#3a2a30" },
  white: { label: "白", color: "#fdfaf6", shade: "#7a6a66", inner: "#f7b0c4", belly: "#f3ede7", cheek: "#f79ab0", feature: "#3a2a30" },
  gray: { label: "灰", color: "#c3c6ce", shade: "#55576a", inner: "#f4a9bf", belly: "#e6e8ec", cheek: "#f28aa6", feature: "#2e2a30" },
  brown: { label: "茶", color: "#ecb676", shade: "#7a4a28", inner: "#f9c0ae", belly: "#fae7cd", cheek: "#f28178", feature: "#3a2a20" },
  black: { label: "黒", color: "#55505e", shade: "#201d24", inner: "#d98ea4", belly: "#bdb6c0", cheek: "#d98ea4", feature: "#f4f1f2" },
});

export const OPTIONS = {
  fur: { label: "肌の色", values: FUR },
  skin: { label: "肌", values: SKIN },
  hair: { label: "髪型", values: { short: { label: "短髪" }, side: { label: "七三分け" }, medium: { label: "少し長め" }, pixie: { label: "ショート" }, bob: { label: "ボブ" }, long: { label: "ロング" }, thin: { label: "薄毛" }, bun: { label: "お団子" } } },
  hairColor: { label: "髪の色", values: HAIR_COLOR },
  glasses: { label: "眼鏡", values: { none: { label: "なし" }, round: { label: "丸" }, square: { label: "四角" } } },
  build: { label: "体型", values: { slim: { label: "細身" }, normal: { label: "ふつう" }, sturdy: { label: "がっしり" } } },
  top: { label: "上の服", values: { suit: { label: "スーツ" }, shirt: { label: "シャツ" }, hoodie: { label: "パーカー" }, blouse: { label: "ブラウス" }, cardigan: { label: "カーディガン" }, down: { label: "ダウン" } } },
  topColor: { label: "上の色", values: TOP_COLOR },
  bottom: { label: "下の服", values: { pants: { label: "ズボン" }, skirt: { label: "スカート" }, shorts: { label: "半ズボン" } } },
  bottomColor: { label: "下の色", values: BOTTOM_COLOR },
};

export type Recipe = { [K in keyof typeof OPTIONS]: keyof (typeof OPTIONS)[K]["values"] };

export const DEFAULT_RECIPE: Recipe = {
  fur: "pink",
  skin: "light",
  hair: "short",
  hairColor: "black",
  glasses: "none",
  build: "normal",
  top: "suit",
  topColor: "navy",
  bottom: "pants",
  bottomColor: "charcoal",
};
