/** 頭。原点は顔の中心で、斜め向きは画面の左を向く。目・まゆ・口は両方の向きで同じ部品を使う */
import React from "react";
import { Paint } from "../recipe";
import { Facing, Glasses, Hair, Mood } from "./persons";

const INK = "#2a2022";
const MOUTH = "#5e2a2c";
const LIP = "#8c4f49";
const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

type EyeKind = "open" | "wide" | "happy" | "shut";
/** まゆの [内側, 外側] の高さ */
type BrowY = [number, number];
type Look = {
  eye: EyeKind;
  lid?: number;
  look?: [number, number];
  near: BrowY;
  far?: BrowY;
  mouth: React.ReactNode;
};

const curve = (d: string) => <path d={d} {...line} stroke={LIP} strokeWidth={8} />;

export const LOOKS: Record<Mood, Look> = {
  calm: { eye: "open", near: [-50, -52], mouth: curve("M-26,-2 Q0,9 28,-5") },
  laugh: {
    eye: "happy",
    near: [-62, -58],
    mouth: (
      <g>
        <path d="M-36,-10 Q0,-4 36,-12 Q26,30 0,30 Q-26,30 -36,-10Z" fill={MOUTH} />
        <path d="M-30,-8 Q0,-3 30,-10 L26,0 Q0,5 -27,2Z" fill="#fff" />
      </g>
    ),
  },
  // 八の字まゆと伏し目。片方のまゆだけ上げると、疑う顔に見える
  puzzled: { eye: "open", lid: 3, look: [0, 5], near: [-70, -46], mouth: curve("M-24,6 Q-10,-6 2,2 T26,-1") },
  shock: { eye: "wide", near: [-76, -70], mouth: <path d="M0,-16 C17,-16 20,24 0,26 C-20,24 -17,-16 0,-16Z" fill={MOUTH} /> },
  angry: {
    eye: "open",
    lid: 5,
    near: [-32, -64],
    mouth: (
      <g>
        <path d="M-32,12 Q0,-18 32,10 Q28,22 0,14 Q-28,20 -32,12Z" fill="#fff" stroke={MOUTH} strokeWidth={6} strokeLinejoin="round" />
      </g>
    ),
  },
  sad: { eye: "open", lid: 8, look: [0, 3], near: [-70, -40], mouth: curve("M-24,14 Q0,-8 24,12") },
  think: { eye: "open", lid: 3, look: [-7, -4], near: [-70, -64], far: [-44, -46], mouth: curve("M0,4 Q14,4 28,-6") },
  closed: { eye: "shut", near: [-50, -52], mouth: curve("M-24,0 Q0,7 26,-2") },
};

/** side は目尻の向き（1 は画面の右） */
const Eye: React.FC<{ x: number; w: number; side: 1 | -1; child?: boolean; lashes?: boolean; kind: EyeKind; lid: number; look: [number, number]; skin: Paint }> = ({ x, w, side, child, lashes, kind, lid, look, skin }) => {
  const [dx, dy] = look;
  // 子供は目の上側を丸く持ち上げる
  const up = child ? 11 : 0;
  return (
    <g transform={`translate(${x},${child ? -4 : -12})${child ? " scale(1.1,1.35)" : lashes ? " scale(1.04,1.3)" : ""}`}>
      {lashes && <path d={`M${(w - 1) * side},-6 l${9 * side},-6 M${(w + 3) * side},-1 l${9 * side},-2`} {...line} stroke={INK} strokeWidth={4} />}
      {kind === "happy" && <path d={`M${-w},5 Q0,-18 ${w},5`} {...line} stroke={INK} strokeWidth={6} />}
      {kind === "shut" && <path d={`M${-w * side},-3 Q0,10 ${w * side},-3 l${6 * side},3`} {...line} stroke={INK} strokeWidth={5} />}
      {kind === "wide" && (
        <g>
          <ellipse rx={w * 0.92} ry={17} fill="#fff" stroke={INK} strokeWidth={4} />
          <circle cx={dx} cy={dy} r={5} fill={INK} />
        </g>
      )}
      {kind === "open" && (
        <g>
          <path d={`M${-w * side},1 Q0,${-16 - up + lid * 1.4} ${w * side},-2 Q${w * 0.3 * side},13 ${-w * side},1Z`} fill="#fff" />
          <ellipse cx={-w * 0.15 + dx} cy={lid * 0.4 + dy} rx={7} ry={8} fill={INK} />
          {lid > 0 && <path d={`M${-(w + 1) * side},0 Q0,${-18 - up} ${(w + 1) * side},-3 L${w * side},${-7 + lid} Q0,${-12 + lid} ${-w * side},${-3 + lid}Z`} fill={skin.color} />}
          <path d={`M${-(w + 3) * side},${1 + lid * 0.3} Q0,${-15 - up + lid * 1.5} ${(w + 2) * side},${-3 + lid * 0.6} l${6 * side},3`} {...line} stroke={INK} strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

const Brow: React.FC<{ inX: number; outX: number; y: BrowY; color: string; thickness: number; rise: number }> = ({ inX, outX, y: [a0, b0], color, thickness, rise }) => {
  const [a, b] = [a0 - rise, b0 - rise];
  return (
    <path d={`M${inX},${a} Q${(inX + outX) / 2},${Math.min(a, b) - rise} ${outX},${b} L${outX},${b + thickness} Q${(inX + outX) / 2},${Math.min(a, b) - rise + thickness} ${inX},${a + thickness + 2}Z`} fill={color} />
  );
};

/** 向きごとの顔の形と、目鼻の位置。eye と brow は [手前, 奥] の順 */
const SHAPE = {
  front: {
    face: "M-108,-60 C-108,-138 -62,-170 0,-170 C62,-170 108,-138 108,-60 C108,20 100,68 74,112 C50,146 24,164 0,164 C-24,164 -50,146 -74,112 C-100,68 -108,20 -108,-60Z",
    eyes: [{ x: 46, w: 22, side: 1 }, { x: -46, w: 22, side: -1 }],
    brows: [{ inX: 18, outX: 80 }, { inX: -18, outX: -80 }],
    nose: "M6,-6 C8,14 20,30 13,39 Q3,49 -11,41",
    mouth: "translate(0,90)",
  },
  diagonal: {
    face: "M-102,-92 C-90,-150 -35,-170 20,-164 C88,-156 116,-100 112,-20 C110,45 90,96 46,130 C16,154 -22,168 -50,156 C-82,142 -96,104 -100,66 C-103,42 -122,26 -114,4 C-108,-12 -108,-22 -110,-34 C-112,-54 -108,-74 -102,-92Z",
    eyes: [{ x: -6, w: 23, side: 1 }, { x: -84, w: 15, side: -1 }],
    brows: [{ inX: -32, outX: 30 }, { inX: -70, outX: -106 }],
    nose: "M-50,-14 C-52,12 -66,30 -74,42 C-80,56 -60,62 -48,56 Q-40,60 -32,52",
    mouth: "translate(-45,90) scale(0.95,1)",
  },
} as const;

/** 女性はあごを細くする */
const FEMALE_FACE: Record<Facing, string> = {
  front: "M-104,-60 C-104,-138 -60,-170 0,-170 C60,-170 104,-138 104,-60 C104,16 92,66 62,108 C38,140 18,156 0,156 C-18,156 -38,140 -62,108 C-92,66 -104,16 -104,-60Z",
  diagonal: "M-102,-92 C-90,-150 -35,-170 20,-164 C86,-156 112,-100 108,-20 C104,42 82,90 40,124 C10,148 -22,160 -46,148 C-74,132 -92,100 -97,64 C-100,42 -118,26 -110,4 C-105,-12 -106,-22 -108,-34 C-112,-54 -108,-74 -102,-92Z",
};

/** 子供はあごが短く丸い輪郭と、小さい鼻にする */
const CHILD_SHAPE: Record<Facing, { face: string; nose: string }> = {
  front: {
    face: "M-110,-60 C-110,-138 -62,-170 0,-170 C62,-170 110,-138 110,-60 C114,6 108,58 82,94 C58,128 28,144 0,144 C-28,144 -58,128 -82,94 C-108,58 -114,6 -110,-60Z",
    nose: "M-6,30 Q3,39 13,29",
  },
  diagonal: {
    face: "M-102,-92 C-90,-150 -35,-170 20,-164 C88,-156 116,-100 112,-20 C112,40 94,86 48,116 C16,138 -22,150 -52,140 C-86,126 -108,94 -106,58 C-105,38 -116,24 -110,6 C-104,-12 -108,-22 -110,-34 C-112,-54 -108,-74 -102,-92Z",
    nose: "M-70,28 Q-72,42 -54,40",
  },
};

const frontEar = (
  <g>
    <path d="M102,-12 C124,-36 146,-14 141,14 C137,42 120,60 100,50Z" />
  </g>
);

const BACK_HAIR = {
  front: {
    short: "M-118,-20 C-146,-206 146,-206 118,-20 L104,14 L-104,14Z",
    side: "M-118,-20 C-146,-206 146,-206 118,-20 L104,14 L-104,14Z",
    medium: "M-126,-20 C-150,-206 150,-206 126,-20 C132,20 134,44 122,62 C112,50 100,44 88,42 L-88,42 C-100,44 -112,50 -122,62 C-134,44 -132,20 -126,-20Z",
  },
  diagonal: {
    short: "M20,-160 C120,-185 165,-110 152,-30 C146,20 128,56 96,68 L60,20Z",
    side: "M20,-160 C120,-185 165,-110 152,-30 C146,20 128,56 96,68 L60,20Z",
    medium: "M20,-160 C130,-190 178,-100 164,-10 C160,30 170,60 142,84 C126,74 108,70 84,68 L60,20Z",
  },
} as Record<Facing, Record<Hair, string>>;
// 女性の髪型（後ろ）
Object.assign(BACK_HAIR.front, {
  pixie: "M-118,-20 C-146,-206 146,-206 118,-20 C122,10 118,30 110,40 L-110,40 C-118,30 -122,10 -118,-20Z",
  bob: "M-128,-30 C-152,-210 152,-210 128,-30 C146,40 148,110 112,138 C90,146 70,130 60,110 L-60,110 C-70,130 -90,146 -112,138 C-148,110 -146,40 -128,-30Z",
  long: "M-126,-30 C-150,-210 150,-210 126,-30 C152,60 138,160 158,270 C120,292 76,286 56,250 L-56,250 C-76,286 -120,292 -158,270 C-138,160 -152,60 -126,-30Z",
});
Object.assign(BACK_HAIR.diagonal, {
  pixie: "M20,-160 C120,-185 162,-110 150,-30 C148,20 136,56 100,78 L60,20Z",
  bob: "M10,-170 C140,-200 186,-90 168,10 C166,70 180,120 140,148 C110,156 84,140 68,112 L40,20Z",
  long: "M10,-170 C140,-200 186,-90 166,10 C158,90 190,180 170,268 C130,292 80,280 56,240 L30,20Z",
});
// 年配向け（後ろ）。薄毛は横と後ろだけ、お団子は上か後ろに丸を足す
Object.assign(BACK_HAIR.front, {
  thin: "M-116,-50 C-132,-20 -126,6 -106,16 L106,16 C126,6 132,-20 116,-50Z",
  bun: "M-118,-20 C-146,-206 146,-206 118,-20 L104,14 L-104,14Z M-46,-198 a46,42 0 1,1 92,0 a46,42 0 1,1 -92,0Z",
});
Object.assign(BACK_HAIR.diagonal, {
  thin: "M96,-96 C162,-80 166,10 100,66 L60,10Z",
  bun: "M20,-160 C120,-185 165,-110 152,-30 C146,20 128,56 96,68 L60,20Z M108,-160 a46,44 0 1,1 92,0 a46,44 0 1,1 -92,0Z",
});

/** 前髪。d は面の形、shine は艶、part は分け目 */
const YOUNG_HAIR = {
  front: {
    short: {
      d: "M-112,-14 C-136,-150 -86,-216 0,-216 C90,-216 136,-150 112,-14 L100,-50 C96,-80 88,-96 76,-108 C40,-92 -22,-96 -56,-128 C-64,-108 -80,-94 -100,-86 C-102,-66 -106,-40 -112,-14Z",
      shine: "M-54,-140 Q-36,-184 6,-196 M-34,-138 Q4,-170 66,-164",
    },
    side: {
      d: "M-112,-14 C-132,-130 -108,-204 -50,-214 C10,-246 132,-214 134,-124 C136,-86 124,-46 112,-14 L101,-58 C98,-90 90,-108 74,-118 C22,-100 -30,-106 -58,-150 C-64,-120 -80,-102 -98,-94 C-104,-70 -106,-40 -112,-14Z",
      shine: "M-32,-188 Q46,-210 106,-150 M-36,-164 Q24,-160 86,-138",
      part: "M-56,-154 C-62,-170 -59,-186 -48,-198",
    },
    medium: {
      d: "M-122,4 C-150,-142 -96,-222 4,-222 C102,-222 150,-142 122,4 L103,22 C104,-18 100,-52 90,-78 C54,-104 6,-84 -34,-82 C-60,-80 -82,-84 -96,-76 C-102,-46 -105,-14 -103,22Z",
      shine: "M-66,-144 Q-38,-194 18,-200 M-48,-126 Q14,-176 84,-148",
    },
  },
  diagonal: {
    short: {
      d: "M-108,-70 C-132,-170 -62,-218 18,-216 C108,-216 160,-160 154,-74 C152,-46 146,-24 134,-4 C126,-36 110,-46 92,-40 C78,-34 76,-12 74,8 C60,-4 56,-24 60,-50 C62,-72 56,-90 44,-102 C18,-88 -30,-94 -68,-118 C-74,-100 -90,-84 -108,-70Z",
      shine: "M-66,-138 Q-46,-184 0,-196 M-46,-136 Q0,-168 70,-158",
    },
    side: {
      d: "M-108,-70 C-130,-160 -100,-208 -44,-216 C20,-252 166,-216 158,-80 C154,-48 146,-24 134,-4 C126,-36 110,-46 92,-40 C78,-34 76,-12 74,8 C60,-4 56,-24 60,-50 C62,-80 52,-104 36,-120 C2,-106 -42,-112 -70,-150 C-76,-122 -90,-96 -108,-70Z",
      shine: "M-40,-192 Q44,-216 118,-154 M-44,-166 Q24,-164 76,-136",
      part: "M-68,-154 C-72,-172 -62,-188 -47,-202",
    },
    medium: {
      d: "M-108,-70 C-134,-172 -64,-224 20,-222 C116,-222 170,-162 162,-64 C160,-22 166,20 146,48 C140,16 130,-10 110,-10 C92,-12 80,2 76,26 C62,6 56,-22 60,-48 C62,-72 54,-90 42,-102 C10,-80 -40,-82 -82,-94 C-90,-90 -100,-82 -108,-70Z",
      shine: "M-66,-140 Q-44,-188 6,-198 M-44,-136 Q10,-180 90,-156",
    },
  },
} as Record<Facing, Record<Hair, { d: string; shine: string; part?: string }>>;

// 女性の髪型（前）
Object.assign(YOUNG_HAIR.front, {
  pixie: {
    d: "M-118,26 C-148,-140 -96,-224 4,-222 C104,-222 148,-140 118,26 L100,4 C102,-30 98,-56 86,-78 C40,-78 -20,-96 -52,-134 C-62,-104 -80,-84 -98,-70 C-102,-44 -104,-20 -100,4Z",
    shine: "M-60,-160 Q-30,-200 20,-202 M-24,-150 Q34,-176 92,-132",
  },
  bob: {
    d: "M-128,110 C-160,-110 -108,-224 0,-224 C108,-224 160,-110 128,110 C118,122 100,118 92,104 C112,40 108,-30 88,-86 C50,-78 -8,-92 -24,-140 C-40,-108 -66,-90 -90,-84 C-108,-30 -112,40 -92,104 C-100,118 -118,122 -128,110Z",
    shine: "M-74,-150 Q-40,-204 16,-204 M16,-160 Q70,-152 100,-104 M-122,-20 Q-134,40 -118,92 M122,-20 Q134,40 118,92",
  },
  long: {
    d: "M-126,190 C-150,100 -130,40 -130,-40 C-134,-160 -84,-222 0,-222 C84,-222 134,-160 130,-40 C130,40 150,100 126,190 C104,170 96,120 100,60 C108,10 104,-40 88,-84 C56,-92 18,-112 0,-150 C-18,-112 -56,-92 -88,-84 C-104,-40 -108,10 -100,60 C-96,120 -104,170 -126,190Z",
    shine: "M-74,-150 Q-44,-198 -8,-206 M74,-150 Q44,-198 8,-206 M-122,0 Q-132,80 -118,150 M122,0 Q132,80 118,150",
  },
});
Object.assign(YOUNG_HAIR.diagonal, {
  pixie: {
    d: "M-108,-66 C-132,-172 -64,-224 20,-222 C116,-222 166,-156 158,-66 C156,-30 146,4 132,26 C126,-24 112,-40 94,-34 C80,-28 76,-6 76,24 C62,4 54,-26 56,-54 C30,-66 -20,-90 -46,-130 C-60,-104 -84,-84 -108,-66Z",
    shine: "M-62,-160 Q-30,-204 24,-204 M-20,-150 Q40,-174 108,-122",
  },
  bob: {
    d: "M-110,-50 C-138,-170 -66,-226 22,-224 C130,-224 182,-140 170,-20 C166,50 182,104 150,136 C124,146 98,130 82,108 C60,60 50,-10 46,-64 C10,-72 -30,-96 -42,-136 C-56,-104 -80,-80 -110,-50Z",
    shine: "M-68,-156 Q-36,-206 26,-206 M60,-176 Q140,-148 150,-60 M148,0 Q154,66 138,112",
  },
  long: {
    d: "M-110,-50 C-138,-170 -66,-226 22,-224 C130,-224 180,-140 168,-20 C160,70 188,180 158,262 C130,248 104,190 90,130 C62,70 50,-6 46,-64 C10,-74 -32,-98 -44,-140 C-58,-106 -82,-82 -110,-50Z",
    shine: "M-68,-156 Q-36,-206 26,-206 M60,-176 Q140,-148 148,-60 M140,0 Q152,110 150,200",
  },
});

// 年配向け（前）
Object.assign(YOUNG_HAIR.front, {
  thin: {
    d: "M-110,-8 C-130,-70 -116,-124 -84,-140 C-90,-108 -92,-76 -96,-40Z M110,-8 C130,-70 116,-124 84,-140 C90,-108 92,-76 96,-40Z",
    shine: "M-40,-160 Q-6,-180 34,-166 M-20,-150 Q14,-164 52,-146",
    part: "M-40,-160 Q-6,-180 34,-166 M-20,-150 Q14,-164 52,-146",
  },
  bun: {
    d: "M-112,-18 C-136,-150 -86,-212 0,-212 C86,-212 136,-150 112,-18 L102,-42 C96,-100 60,-126 0,-126 C-60,-126 -96,-100 -102,-42Z",
    shine: "M-66,-150 Q-34,-190 8,-194 M20,-190 Q70,-176 90,-136 M-20,-224 Q4,-238 26,-226",
  },
});
Object.assign(YOUNG_HAIR.diagonal, {
  thin: {
    d: "M66,-142 C120,-136 164,-106 154,-60 C152,-36 146,-18 134,-4 C126,-36 110,-46 92,-40 C78,-34 76,-12 74,8 C60,-4 56,-24 60,-50 C64,-80 72,-104 66,-142Z",
    shine: "M-50,-148 Q-8,-178 46,-164 M-24,-138 Q18,-160 68,-140",
    part: "M-50,-148 Q-8,-178 46,-164 M-24,-138 Q18,-160 68,-140",
  },
  bun: {
    d: "M-108,-70 C-132,-170 -62,-212 18,-212 C108,-212 160,-160 154,-74 C152,-46 146,-24 134,-4 C126,-36 110,-46 92,-40 C78,-34 76,-12 74,8 C60,-4 56,-24 60,-50 C62,-90 32,-118 -10,-126 C-50,-130 -90,-108 -108,-70Z",
    shine: "M-62,-148 Q-36,-190 12,-194 M32,-188 Q100,-172 128,-116 M134,-186 Q156,-204 180,-186",
  },
});

const TopHair: React.FC<{ facing: Facing; style: Hair; hair: Paint }> = ({ facing, style, hair }) => {
  const young = YOUNG_HAIR[facing][style];
  return (
    <g>
      <path d={young.d} fill={hair.color} />
      <path d={young.shine} {...line} stroke="#fff" strokeOpacity={0.14} strokeWidth={8} />
      {/* 薄毛の頭頂の毛は、肌の上に髪の色で描く */}
      {young.part && <path d={young.part} {...line} stroke={style === "thin" ? hair.shade : "#fff"} strokeOpacity={style === "thin" ? 1 : 0.4} strokeWidth={5} />}
    </g>
  );
};

/** 後ろ髪。胴の手前に出ないよう、胴より先に描く */
export const BackHair: React.FC<{ facing: Facing; style: Hair; hair: Paint }> = ({ facing, style, hair }) => (
  <path d={BACK_HAIR[facing][style]} fill={hair.shade} />
);

/** 眼鏡のレンズ [中心x, 半分の幅] とつる。奥のレンズは斜め向きだと細く見える */
const GLASSES: Record<Facing, { lenses: [number, number][]; arms: string }> = {
  front: { lenses: [[46, 32], [-46, 32]], arms: "M-14,-18 Q0,-28 14,-18 M78,-18 L108,-22 M-78,-18 L-108,-22" },
  diagonal: { lenses: [[-6, 33], [-84, 22]], arms: "M-62,-18 Q-50,-28 -39,-18 M27,-18 L94,-8" },
};

const Spectacles: React.FC<{ facing: Facing; kind: "round" | "square"; y: number }> = ({ facing, kind, y }) => (
  <g transform={`translate(0,${y})`} {...line} stroke="#2b2630" strokeWidth={6}>
    {GLASSES[facing].lenses.map(([x, r]) => (
      <rect key={x} x={x - r} y={-42} width={r * 2} height={kind === "round" ? 60 : 46} rx={kind === "round" ? Math.min(r, 30) : 8} fill="#fff" fillOpacity={0.12} />
    ))}
    <path d={GLASSES[facing].arms} />
  </g>
);

export type HeadProps = {
  facing: Facing;
  mood: Mood;
  style: Hair;
  female?: boolean;
  child?: boolean;
  old: boolean;
  skin: Paint;
  hair: Paint;
  blink?: boolean;
  talk?: number;
  glasses?: Glasses;
};

export const Head: React.FC<HeadProps> = ({ facing, mood, style, female, child, old, skin, hair, blink, talk = 0, glasses = "none" }) => {
  const look = LOOKS[mood];
  const shape = SHAPE[facing];
  const eye: EyeKind = blink && look.eye !== "happy" ? "shut" : look.eye;
  const diagonalEar = facing === "diagonal" && (
    <g>
      <path d="M88,-22 C112,-46 140,-28 136,4 C133,36 114,58 94,52 C82,44 78,-6 88,-22Z" fill={skin.color} />
      <path d="M102,-12 C122,-22 126,2 114,14 C106,20 110,32 102,36" {...line} stroke={skin.shade} strokeWidth={7} />
    </g>
  );
  return (
    <g>
      {facing === "front" &&
        [1, -1].map((s) => (
          <g key={s} transform={`scale(${s},1)`}>
            <g fill={skin.color}>{frontEar}</g>
            <path d="M114,-2 C130,-12 134,12 122,22 C114,28 118,38 111,42" {...line} stroke={skin.shade} strokeWidth={6} />
          </g>
        ))}
      <path d={child ? CHILD_SHAPE[facing].face : female ? FEMALE_FACE[facing] : shape.face} fill={skin.color} />
      {/* 斜め向きの少し長めは、髪を耳の上に重ねる */}
      {style === "medium" && diagonalEar}
      <TopHair facing={facing} style={style} hair={hair} />
      {(style === "short" || style === "side" || style === "pixie" || style === "thin" || style === "bun") && diagonalEar}
      {shape.brows.map((b, i) => (
        <Brow key={b.inX} {...b} rise={child ? 10 : female ? 8 : 0} y={i === 0 ? look.near : (look.far ?? look.near)} color={hair.shade} thickness={child || female ? 6 : 10} />
      ))}
      {shape.eyes.map((e) => (
        <Eye key={e.x} {...e} child={child} lashes={female} kind={eye} lid={look.lid ?? 0} look={look.look ?? [0, 0]} skin={skin} />
      ))}
      <path d={child ? CHILD_SHAPE[facing].nose : shape.nose} {...line} stroke={skin.shade} strokeWidth={child ? 7 : 8} />
      {glasses !== "none" && <Spectacles facing={facing} kind={glasses} y={child ? 8 : 0} />}
      {old && facing === "front" && (
        <g {...line} stroke={skin.shade} strokeWidth={6}>
          <path d="M-42,-100 Q0,-110 42,-100 M-30,-82 Q0,-90 30,-82" />
          <path d="M-42,50 Q-58,68 -54,96 M42,50 Q58,68 54,96" />
          <path d="M74,-12 L90,-18 M74,-2 L88,4 M-74,-12 L-90,-18 M-74,-2 L-88,4" strokeWidth={4} />
          <path d="M-16,130 Q0,135 16,130" strokeWidth={5} />
        </g>
      )}
      {old && facing === "diagonal" && (
        <g {...line} stroke={skin.shade} strokeWidth={6}>
          <path d="M-72,-98 Q-30,-108 22,-98" />
          <path d="M-60,-80 Q-28,-88 4,-82" />
          <path d="M-16,52 Q6,68 6,100" />
          <path d="M-82,62 Q-90,76 -86,90" />
          <path d="M26,-8 L40,-2 M26,0 L36,8" strokeWidth={4} />
          <path d="M-58,122 Q-46,128 -30,122" strokeWidth={5} />
        </g>
      )}
      <g transform={`${child ? "translate(0,-10) " : ""}${shape.mouth}`}>{talk > 0.08 ? <ellipse cy={4} rx={19} ry={3 + talk * 19} fill={MOUTH} /> : look.mouth}</g>
    </g>
  );
};
