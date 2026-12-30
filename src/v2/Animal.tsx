/** 頭と体がひと続きの丸い動物（うさぎ、ねこ）。原点は両足の間の地面で、y は上が負。斜め向きは画面の左を向く */
import React from "react";
import { OPTIONS, Recipe } from "../recipe";
import { Item, ITEM_HALF, Mark } from "./Item";
import { AnimalKey, Facing, ItemName, MarkName, Mood, PoseName } from "./persons";

type Fur = (typeof OPTIONS.fur.values)[Recipe["fur"]];
type Point = [number, number];
const round = { strokeLinecap: "round", strokeLinejoin: "round" } as const;
const LINE = 9;
const MOUTH = "#5e2a2c";
const INK = "#2a2022";

type EyeKind = "open" | "wide" | "happy" | "shut";
/** まゆは [内側, 外側] の高さ。y は小さいほど上 */
const LOOKS: Record<Mood, { eye: EyeKind; look?: Point; brows?: [Point, Point]; mouth: string; tear?: boolean }> = {
  calm: { eye: "open", mouth: "M-24,0 Q-12,18 0,2 Q12,18 24,0" },
  laugh: { eye: "happy", mouth: "M-30,0 Q0,-4 30,0 Q20,42 0,42 Q-20,42 -30,0Z" },
  puzzled: { eye: "open", look: [0, 5], brows: [[-62, -44], [-62, -44]], mouth: "M-26,14 Q-13,0 0,12 T26,8" },
  shock: { eye: "wide", brows: [[-72, -68], [-72, -68]], mouth: "M0,-4 C18,-4 20,32 0,34 C-20,32 -18,-4 0,-4Z" },
  angry: { eye: "open", brows: [[-36, -62], [-36, -62]], mouth: "M-22,20 Q0,-2 22,20" },
  sad: { eye: "open", look: [0, 3], brows: [[-66, -40], [-66, -40]], mouth: "M-24,22 Q0,2 24,22" },
  think: { eye: "open", look: [-5, -5], brows: [[-68, -64], [-48, -48]], mouth: "M-4,10 Q12,10 24,2" },
  closed: { eye: "shut", mouth: "M-18,4 Q0,14 18,4" },
};

/** 手は短く丸い形。肩から手先までの曲線で表す。front の手は体の手前に描く */
type Reach = { from: Point; via: Point; to: Point; front?: boolean };
const reach = (from: Point, via: Point, to: Point, front?: boolean): Reach => ({ from, via, to, front });
const down = (s: 1 | -1) => reach([150 * s, -240], [200 * s, -220], [220 * s, -168]);

const arms = (pose: PoseName, facing: Facing): [Reach, Reach] => {
  switch (pose) {
    case "stand": return [down(-1), down(1)];
    case "sit": return [reach([-150, -220], [-196, -190], [-204, -112]), reach([150, -220], [196, -190], [204, -112])];
    case "point":
      return facing === "front"
        ? [down(-1), reach([150, -240], [206, -262], [258, -332])]
        : [reach([-150, -240], [-206, -262], [-258, -332]), down(1)];
    case "cross": return [reach([-146, -232], [-106, -150], [62, -196], true), reach([146, -232], [104, -128], [-62, -166], true)];
    case "phone": return [reach([-146, -234], [-128, -152], [-46, -190], true), reach([146, -234], [128, -152], [46, -190], true)];
    case "call": return [down(-1), reach([160, -230], [258, -262], [200, -366], true)];
    case "headHold": return [reach([-166, -270], [-262, -360], [-146, -482], true), reach([166, -270], [262, -360], [146, -482], true)];
    case "chin": return [reach([-148, -228], [-90, -130], [54, -182], true), reach([148, -214], [116, -196], [34, -276], true)];
  }
};

/** 曲線に沿った手の形。start から手先を回って戻る（start が 0 より大きいと、付け根の輪郭を描かない） */
const paw = ({ from, via, to }: Reach, start: number) => {
  const edge = (t: number, k: 1 | -1) => {
    const at = (i: 0 | 1) => (1 - t) ** 2 * from[i] + 2 * t * (1 - t) * via[i] + t * t * to[i];
    const slope = (i: 0 | 1) => (1 - t) * (via[i] - from[i]) + t * (to[i] - via[i]);
    const dx = slope(0);
    const dy = slope(1);
    const half = (30 + 4 * t) / Math.hypot(dx, dy);
    return `${(at(0) - k * dy * half).toFixed(1)},${(at(1) + k * dx * half).toFixed(1)}`;
  };
  const ts = Array.from({ length: 13 }, (_, i) => start + ((1 - start) * i) / 12);
  return `M${ts.map((t) => edge(t, 1)).join(" L")} A34,34 0 0 0 ${edge(1, -1)} L${[...ts].reverse().map((t) => edge(t, -1)).join(" L")}`;
};

const Ears: React.FC<{ kind: AnimalKey; front: boolean; fur: Fur }> = ({ kind, front, fur }) => {
  const rabbit = kind === "rabbit";
  const places = rabbit
    ? front ? [[-76, -540, -10], [76, -540, 10]] : [[-58, -542, -6], [92, -532, 18]]
    : front ? [[-112, -512, -26], [112, -512, 26]] : [[-100, -516, -24], [124, -500, 34]];
  const outer = rabbit ? "M-42,30 C-74,-110 -60,-298 0,-302 C60,-298 74,-110 42,30Z" : "M-76,34 Q-56,-76 -18,-124 Q0,-144 18,-124 Q56,-76 76,34Z";
  const inner = rabbit ? "M-18,-14 C-38,-110 -28,-248 0,-252 C28,-248 38,-110 18,-14Z" : "M-40,-6 Q-30,-62 -8,-90 Q0,-98 8,-90 Q30,-62 40,-6Z";
  return (
    <g>
      {places.map(([x, y, turn]) => (
        <g key={x} transform={`translate(${x},${y}) rotate(${turn})`}>
          <path d={outer} fill={fur.color} stroke={fur.shade} strokeWidth={LINE} {...round} />
          <path d={inner} fill={fur.inner} />
        </g>
      ))}
    </g>
  );
};

const Eye: React.FC<{ x: number; kind: EyeKind; look: Point; fur: Fur }> = ({ x, kind, look: [dx, dy], fur }) => {
  // 黒い体では瞳が沈むので、白目を付ける
  const white = fur === OPTIONS.fur.values.black;
  return (
    <g transform={`translate(${x},0)`}>
      {kind === "happy" && <path d="M-24,8 Q0,-22 24,8" fill="none" stroke={fur.feature} strokeWidth={10} {...round} />}
      {kind === "shut" && <path d="M-24,-2 Q0,18 24,-2" fill="none" stroke={fur.feature} strokeWidth={10} {...round} />}
      {kind === "open" && (
        <g>
          {white && <ellipse rx={32} ry={37} fill="#fff" />}
          <ellipse cx={dx} cy={dy} rx={24} ry={29} fill={INK} />
          <circle cx={dx + 8} cy={dy - 11} r={10} fill="#fff" />
          <circle cx={dx - 8} cy={dy + 11} r={5} fill="#fff" />
        </g>
      )}
      {kind === "wide" && (
        <g>
          <circle r={36} fill="#fff" stroke={INK} strokeWidth={8} />
          <circle r={11} fill={INK} />
        </g>
      )}
    </g>
  );
};

export type AnimalProps = {
  kind: AnimalKey;
  fur: Recipe["fur"];
  facing: Facing;
  pose: PoseName;
  mood: Mood;
  view?: string;
  flip?: boolean;
  blink?: boolean;
  talk?: number;
  breath?: number;
  item?: ItemName;
  mark?: MarkName;
  text?: string;
};

export const Animal: React.FC<AnimalProps> = ({ kind, fur: furKey, facing, pose, mood, view = "-300 -1090 600 1150", flip, blink, talk = 0, breath = 0, item = "none", mark = "none", text }) => {
  const fur = OPTIONS.fur.values[furKey];
  const look = LOOKS[mood];
  const eye: EyeKind = blink && look.eye !== "happy" ? "shut" : look.eye;
  const front = facing === "front";
  const sit = pose === "sit";
  const cat = kind === "cat";
  // 斜め向きは顔の部品を左へ寄せ、奥の目を寄せる
  const face = front ? 0 : -46;
  const eyes = front ? [-84, 84] : [-72, 64];
  const tilt = pose === "chin" ? 5 : pose === "call" ? 4 : 0;
  const holding = item !== "none";
  const itemX = front ? 0 : -24;
  // 物を持つときは、手を持ち物の両端に添える。手は持ち物の手前に描く
  const hands = item === "none"
    ? arms(pose, facing)
    : ([-1, 1] as const).map((s) => reach([150 * s, -240], [200 * s, -170], [itemX + (ITEM_HALF[item] + 12) * s, -168], true));
  // 持つときは付け根を描かず、手先だけを持ち物に重ねる
  const pawStart = holding ? 0.6 : 0;
  const side = hands.filter((h) => !h.front);
  const part = { fill: fur.color, stroke: fur.shade, strokeWidth: LINE, ...round };
  const body = front
    ? "M0,-570 C112,-570 188,-498 188,-402 C188,-352 174,-316 184,-270 C224,-146 194,-36 0,-36 C-194,-36 -224,-146 -184,-270 C-174,-316 -188,-352 -188,-402 C-188,-498 -112,-570 0,-570Z"
    : "M-4,-570 C104,-572 180,-502 182,-406 C184,-350 170,-316 186,-268 C228,-146 190,-36 -6,-36 C-196,-36 -218,-140 -188,-264 C-176,-302 -204,-340 -198,-398 C-194,-500 -112,-569 -4,-570Z";
  const tail = front ? "M110,-90 C270,-50 296,-170 248,-262" : "M120,-96 C276,-56 300,-184 254,-280";
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={view} width="100%" height="100%">
      <g transform={flip ? "scale(-1,1)" : undefined}>
        {cat && (
          <g fill="none" {...round}>
            <path d={tail} stroke={fur.shade} strokeWidth={58} />
            <path d={tail} stroke={fur.color} strokeWidth={40} />
          </g>
        )}
        {/* うさぎのしっぽは斜め向きで見える */}
        {!cat && !front && <circle cx={188} cy={-112} r={42} {...part} />}
        {!sit && [-1, 1].map((s) => <ellipse key={s} cx={s * 84 + (front ? 0 : -16)} cy={-28} rx={front ? 52 : 60} ry={30} {...part} />)}
        <g transform={`translate(0,${breath + (sit ? 24 : 0)}) rotate(${tilt} 0 -40)`}>
          <Ears kind={kind} front={front} fur={fur} />
          {/* 手の輪郭を体の後ろに敷き、面を手前に描くと、体とひと続きの外形になる */}
          {hands.map((h) => (
            <path key={h.to.join()} d={`${paw(h, 0)}Z`} fill="none" stroke={fur.shade} strokeWidth={LINE * 2} {...round} />
          ))}
          <path d={body} {...part} />
          <ellipse cx={front ? 0 : -32} cy={-138} rx={82} ry={66} fill={fur.belly} />
          {side.map((h) => (
            <path key={h.to.join()} d={`${paw(h, 0)}Z`} fill={fur.color} />
          ))}
          <g transform={`translate(${face},-402)`}>
            {eyes.map((x, i) => {
              const out = i === 0 ? -1 : 1;
              return (
                <g key={x}>
                  <ellipse cx={x + out * 40} cy={52} rx={40} ry={23} fill={fur.cheek} opacity={0.55} />
                  <path d={[-19, 0, 19].map((d) => `M${x + out * 40 + d + 6},42 l-11,20`).join(" ")} stroke={fur.cheek} strokeWidth={5} {...round} />
                  <Eye x={x} kind={eye} look={look.look ?? [0, 0]} fur={fur} />
                  {look.brows && <path d={`M${x - out * 24},${look.brows[i][0]} L${x + out * 24},${look.brows[i][1]}`} stroke={fur.feature} strokeWidth={10} {...round} />}
                  {cat && <path d={`M${x + out * 86},14 l${out * 56},-12 M${x + out * 90},42 l${out * 54},10`} stroke={fur.feature} strokeWidth={5} opacity={0.75} {...round} />}
                </g>
              );
            })}
            {look.tear && <path d={`M${eyes[1] + 10},28 q14,26 0,34 q-14,-8 0,-34Z`} fill="#8fd0ff" />}
            <path d="M-11,28 Q0,23 11,28 Q5,39 0,39 Q-5,39 -11,28Z" fill={fur.feature} />
            <g transform="translate(0,48) scale(1.25)">
              {talk > 0.08 ? (
                <ellipse cy={16} rx={20} ry={4 + talk * 20} fill={MOUTH} stroke={fur.feature} strokeWidth={4} />
              ) : (
                <path d={look.mouth} fill={look.mouth.endsWith("Z") ? MOUTH : "none"} stroke={fur.feature} strokeWidth={6} {...round} />
              )}
            </g>
          </g>
          {holding && (
            <g transform={`translate(${itemX},-176)`}>
              <Item item={item} text={text} mirrored={flip} />
            </g>
          )}
          {hands.filter((h) => h.front).map((h) => (
            <g key={h.to.join()}>
              <path d={`${paw(h, pawStart)}Z`} fill={fur.color} />
              <path d={paw(h, holding ? pawStart : 0.3)}fill="none" stroke={fur.shade} strokeWidth={LINE} {...round} />
            </g>
          ))}
          {!holding && pose === "phone" && <rect x={-34} y={-262} width={68} height={108} rx={12} fill="#29272e" />}
          {!holding && pose === "call" && <rect x={166} y={-442} width={62} height={108} rx={12} fill="#29272e" />}
          {mark !== "none" && (
            <g transform="translate(220,-570)">
              <Mark mark={mark} mirrored={flip} />
            </g>
          )}
        </g>
        {/* 座るときは足の裏を前に出す */}
        {sit &&
          [-1, 1].map((s) => (
            <g key={s} transform={`translate(${s * 122 + (front ? 0 : -24)},-44)`}>
              <ellipse rx={56} ry={48} {...part} />
              <ellipse cy={8} rx={28} ry={23} fill={fur.inner} />
            </g>
          ))}
      </g>
    </svg>
  );
};
