/** 人物の定義。向きを変えても同じ人に見えるように、色と特徴は人物ごとに1か所で持つ */
import { Recipe } from "../recipe";

export const PERSONS = {
  boy: { label: "男の子" },
  girl: { label: "女の子" },
  adultMan: { label: "成人男性" },
  adultWoman: { label: "成人女性" },
  oldMan: { label: "老人男性" },
  oldWoman: { label: "老人女性" },
  rabbit: { label: "うさぎ" },
  cat: { label: "ねこ" },
};
export type PersonKey = keyof typeof PERSONS;

/** 動物は髪型と服が無い。fur は最初の色、face は顔のアップの範囲 */
export const ANIMALS = {
  rabbit: { fur: "pink" as Recipe["fur"], face: "-320 -870 640 620" },
  cat: { fur: "brown" as Recipe["fur"], face: "-300 -700 600 460" },
};
export type AnimalKey = keyof typeof ANIMALS;

export const MOODS = {
  calm: "平静", laugh: "笑い", puzzled: "困惑", shock: "驚き", angry: "怒り", sad: "悲しみ", think: "考える", closed: "目を閉じる",
};
export type Mood = keyof typeof MOODS;

/** 手に持つ物。選ぶと、ポーズの腕は両手で持つ形になる */
export const ITEMS = { none: "なし", flip: "フリップ", money: "お金", document: "書類" };
export type ItemName = keyof typeof ITEMS;

/** 漫符。頭の横に出す記号で、持ち物と一緒に使える */
export const MARKS = { none: "なし", exclaim: "！", question: "？", sweat: "汗", anger: "怒り" };
export type MarkName = keyof typeof MARKS;

export const COLOR_KEYS = ["skin", "hairColor", "topColor", "bottomColor"] as const;
export type Colors = Pick<Recipe, (typeof COLOR_KEYS)[number]>;

export type Facing = "front" | "diagonal";
export type PoseName = "stand" | "sit" | "point" | "cross" | "phone" | "call" | "headHold" | "chin";

const ALL_POSES: PoseName[] = ["stand", "sit", "point", "cross", "phone", "call", "headHold", "chin"];
export type Hair = "short" | "side" | "medium" | "pixie" | "bob" | "long" | "thin" | "bun";
export type Top = "suit" | "shirt" | "hoodie" | "down" | "blouse" | "cardigan";
export type Bottom = "pants" | "skirt" | "shorts";
export type Build = "normal" | "slim" | "sturdy";
export type Glasses = "none" | "round" | "square";

type Spec = {
  facings: Facing[];
  /** 髪型・服装・体型の候補。先頭が最初の値 */
  hairs: Hair[];
  tops: Top[];
  builds: Build[];
  bottoms: Bottom[];
  female?: boolean;
  /** 子供は全体を小さくし、頭を大きめにする */
  child?: boolean;
  poses: PoseName[];
  colors: Colors;
  /** 顔にしわを描く */
  old: boolean;
};

/** 描き終えた人物だけを持つ */
export const DRAWN = {
  boy: {
    facings: ["front", "diagonal"],
    hairs: ["short", "medium", "side"],
    tops: ["hoodie", "shirt", "down"],
    builds: ["normal", "slim", "sturdy"],
    bottoms: ["shorts", "pants"],
    poses: ALL_POSES,
    colors: { skin: "light", hairColor: "black", topColor: "green", bottomColor: "navy" },
    old: false,
    child: true,
  },
  girl: {
    facings: ["front", "diagonal"],
    hairs: ["bob", "long", "pixie"],
    tops: ["blouse", "cardigan", "hoodie"],
    builds: ["normal", "slim", "sturdy"],
    bottoms: ["skirt", "pants"],
    poses: ALL_POSES,
    colors: { skin: "light", hairColor: "darkBrown", topColor: "red", bottomColor: "navy" },
    old: false,
    female: true,
    child: true,
  },
  adultMan: {
    facings: ["front", "diagonal"],
    hairs: ["short", "side", "medium"],
    tops: ["suit", "shirt", "hoodie"],
    builds: ["normal", "slim", "sturdy"],
    bottoms: ["pants"],
    poses: ALL_POSES,
    colors: { skin: "light", hairColor: "black", topColor: "navy", bottomColor: "charcoal" },
    old: false,
  },
  adultWoman: {
    facings: ["front", "diagonal"],
    hairs: ["bob", "pixie", "long"],
    tops: ["suit", "blouse", "cardigan"],
    builds: ["normal", "slim", "sturdy"],
    bottoms: ["pants", "skirt"],
    poses: ALL_POSES,
    colors: { skin: "light", hairColor: "darkBrown", topColor: "gray", bottomColor: "charcoal" },
    old: false,
    female: true,
  },
  oldMan: {
    facings: ["front", "diagonal"],
    hairs: ["thin", "short", "side"],
    tops: ["cardigan", "shirt", "suit"],
    builds: ["normal", "slim", "sturdy"],
    bottoms: ["pants"],
    poses: ALL_POSES,
    colors: { skin: "medium", hairColor: "ash", topColor: "gray", bottomColor: "charcoal" },
    old: true,
  },
  oldWoman: {
    facings: ["front", "diagonal"],
    hairs: ["bun", "pixie", "bob"],
    tops: ["cardigan", "blouse", "hoodie"],
    builds: ["normal", "slim", "sturdy"],
    bottoms: ["skirt", "pants"],
    poses: ALL_POSES,
    colors: { skin: "light", hairColor: "white", topColor: "green", bottomColor: "charcoal" },
    old: true,
    female: true,
  },
} satisfies Partial<Record<PersonKey, Spec>>;
export type DrawnPerson = keyof typeof DRAWN;
