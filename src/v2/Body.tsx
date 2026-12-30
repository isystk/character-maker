/** 胴、腕、手、脚。原点は両足の間の地面で、y は上が負 */
import React from "react";
import { Paint } from "../recipe";
import { Facing, Top } from "./persons";

export type Point = [number, number];

const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** 関節の角度から次の点を出す。角度は真下が 0、画面の右回りが正 */
export const joint = ([x, y]: Point, deg: number, len: number): Point => {
  const r = (deg * Math.PI) / 180;
  return [x + Math.sin(r) * len, y + Math.cos(r) * len];
};

/** 両端の太さが違う、丸い端の形 */
const tapered = (a: Point, b: Point, wa: number, wb: number) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / len;
  const ny = (b[0] - a[0]) / len;
  const at = (p: Point, w: number, s: number) => `${p[0] + (nx * w * s) / 2},${p[1] + (ny * w * s) / 2}`;
  return `M${at(a, wa, 1)} L${at(b, wb, 1)} A${wb / 2},${wb / 2} 0 0 0 ${at(b, wb, -1)} L${at(a, wa, -1)} A${wa / 2},${wa / 2} 0 0 0 ${at(a, wa, 1)}Z`;
};

/** ダウンの縫い目とそで口。線分に直角に入れる */
const across = (a: Point, b: Point, wa: number, wb: number, at: number[]) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / len;
  const ny = (b[0] - a[0]) / len;
  return at
    .map((t) => {
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const w = (wa + (wb - wa) * t) / 2 - 4;
      return `M${x - nx * w},${y - ny * w} Q${x + ((b[0] - a[0]) / len) * 10},${y + ((b[1] - a[1]) / len) * 10} ${x + nx * w},${y + ny * w}`;
    })
    .join(" ");
};

/** 腕の両側の線。肩の丸みには線を引かず、胴になじませる */
const sides = (a: Point, b: Point, wa: number, wb: number, from: number) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / len;
  const ny = (b[0] - a[0]) / len;
  return [1, -1]
    .map((s) => {
      const x = a[0] + (b[0] - a[0]) * from;
      const y = a[1] + (b[1] - a[1]) * from;
      const w = wa + (wb - wa) * from;
      return `M${x + (nx * w * s) / 2},${y + (ny * w * s) / 2} L${b[0] + (nx * wb * s) / 2},${b[1] + (ny * wb * s) / 2}`;
    })
    .join(" ");
};

export type HandShape = "relaxed" | "phone" | "point" | "none";

/** そで口の線。down と hoodie は太い */
const CUFF: Record<Top, { width: number; white?: boolean }> = {
  suit: { width: 10, white: true },
  shirt: { width: 10 },
  hoodie: { width: 22 },
  down: { width: 14 },
  blouse: { width: 16 },
  cardigan: { width: 22 },
};

/** 手。原点は手首で、指は +y の向き、親指は +x の側 */
const Hand: React.FC<{ shape: HandShape; skin: Paint }> = ({ shape, skin }) =>
  shape === "none" ? null : shape === "point" ? (
    <g>
      <path d="M-20,0 C-32,18 -30,46 -10,52 C10,58 28,44 28,28 C28,16 24,6 20,0Z" fill={skin.color} />
      <path d="M-14,36 L-12,100" {...line} stroke={skin.color} strokeWidth={17} />
      <path d="M2,36 q8,8 16,2" {...line} stroke={skin.shade} strokeWidth={4} />
    </g>
  ) : shape === "relaxed" ? (
    <g>
      <path
        d="M-20,0 C-30,16 -34,36 -28,52 C-26,66 -16,78 -9,72 L-6,60 C-6,80 2,86 8,80 L9,62 C12,78 20,80 24,72 L22,44 C28,46 32,58 39,54 C40,38 30,18 20,0Z"
        fill={skin.color}
      />
      <path d="M-7,44 L-6,60 M9,46 L9,62" {...line} stroke={skin.shade} strokeWidth={4} />
    </g>
  ) : (
    <g>
      <path d="M-22,0 C-30,26 -26,58 -6,70 C14,76 28,58 26,34 C24,18 22,8 20,0Z" fill={skin.color} />
      <rect x={-22} y={28} width={46} height={118} rx={11} fill="#29272e" transform="rotate(6 0 80)" />
      {[46, 68, 90].map((y) => (
        <path key={y} d={`M24,${y} C2,${y - 8} -18,${y - 2} -16,${y + 8} C-14,${y + 18} 6,${y + 16} 26,${y + 14}Z`} fill={skin.color} stroke={skin.shade} strokeWidth={3} />
      ))}
    </g>
  );

const UPPER = 150;
const FORE = 135;

export type ArmPose = {
  upper: number;
  fore: number;
  hand: HandShape;
  /** 手前に曲げる腕は短く見えるので、長さを上書きする */
  upperLen?: number;
  foreLen?: number;
};

/** width は体型による手足の太さの倍率。手と靴は変えない */
export const Arm: React.FC<ArmPose & { shoulder: Point; clothes: Top; width: number; mirror?: boolean; paint: Paint; skin: Paint }> = ({
  shoulder, upper, fore, hand, upperLen = UPPER, foreLen = FORE, clothes, width, mirror, paint, skin,
}) => {
  const elbow = joint(shoulder, upper, upperLen);
  const wrist = joint(elbow, fore, foreLen);
  const down = clothes === "down";
  const [a, b, c] = [80 * width, 66 * width, 48 * width];
  const cuff = CUFF[clothes];
  return (
    <g>
      <path d={tapered(shoulder, elbow, a, b)} fill={paint.color} />
      <path d={sides(shoulder, elbow, a, b, 0.22)} {...line} stroke={paint.shade} strokeWidth={5} />
      {down && <path d={across(shoulder, elbow, a, b, [0.4, 0.72])} {...line} stroke={paint.shade} strokeWidth={6} />}
      <g transform={`translate(${wrist.join(",")}) rotate(${-fore})${mirror ? " scale(-1,1)" : ""}`}>
        <Hand shape={hand} skin={skin} />
      </g>
      <path d={tapered(elbow, wrist, b, c)} fill={paint.color} />
      <path d={sides(elbow, wrist, b, c, 0.12)} {...line} stroke={paint.shade} strokeWidth={5} />
      {down && <path d={across(elbow, wrist, b, c, [0.34, 0.64])} {...line} stroke={paint.shade} strokeWidth={6} />}
      {/* 手を描かない腕は組んだ下になるので、そで口も出さない */}
      {hand !== "none" && <path d={across(elbow, wrist, b, c + 8, [0.95])} {...line} stroke={cuff.white ? "#fff" : paint.shade} strokeWidth={cuff.width} />}
    </g>
  );
};

/** 脚と靴。斜め向きの靴はつま先が画面の左を向く */
export const Leg: React.FC<{ hip: Point; knee: Point; ankle: Point; facing: Facing; width: number; paint: Paint }> = ({ hip, knee, ankle, facing, width, paint }) => (
  <g>
    <path d={tapered(hip, knee, 86 * width, 62 * width)} fill={paint.color} />
    <path d={tapered(knee, ankle, 62 * width, 48 * width)} fill={paint.color} />
    <g transform={`translate(${ankle.join(",")})`}>
      {facing === "diagonal" ? (
        <g>
          <path d="M-26,-12 L26,-12 C32,6 34,28 28,40 L-66,40 C-78,30 -68,10 -44,6 C-34,4 -28,-2 -26,-12Z" fill="#43312b" />
          <path d="M-70,32 L30,32 L28,44 L-66,44Z" fill="#2b1f1c" />
        </g>
      ) : (
        <g>
          <path d="M-26,-12 L26,-12 C36,4 44,26 36,40 L-36,40 C-44,26 -36,4 -26,-12Z" fill="#43312b" />
          <path d="M-39,32 L39,32 L35,44 L-35,44Z" fill="#2b1f1c" />
        </g>
      )}
    </g>
  </g>
);

const JACKET: Record<Facing, string> = {
  diagonal: "M-78,-668 C-124,-650 -134,-610 -126,-520 C-122,-450 -112,-390 -108,-336 C-60,-316 40,-312 106,-330 C110,-400 128,-470 130,-540 C134,-620 122,-656 68,-672 C30,-642 -30,-640 -78,-668Z",
  front: "M-74,-668 C-124,-652 -130,-610 -126,-520 C-122,-450 -110,-390 -110,-332 C-60,-312 60,-312 110,-332 C110,-390 122,-450 126,-520 C130,-610 124,-652 74,-668 C40,-640 -40,-640 -74,-668Z",
};

/** ネクタイは上着の色と重ならないようにする */
const tieColor = (paint: Paint) => (paint.label === "赤" ? "#2f4070" : "#9e434b");

/** 胸の中心線。斜め向きは左へ寄る */
const center = (facing: Facing) => (facing === "front" ? 0 : -24);
/** えり元の中心。首に合わせるので、斜め向きでも胸ほど左へ寄せない */
const throat = (facing: Facing) => (facing === "front" ? 0 : -4);

const Suit: React.FC<{ facing: Facing; paint: Paint; female?: boolean }> = ({ facing, paint, female }) => {
  const c = center(facing);
  const k = throat(facing);
  const [l, r] = facing === "front" ? [-64, 64] : [-52, 52];
  return (
    <g>
      <path d={`M${l},-668 L${r},-670 L${c},-494Z`} fill="#fff" />
      {!female && <path d={`M${k - 13},-650 L${k + 13},-650 L${k + 8},-628 L${c + 17},-538 L${c},-514 L${c - 17},-538 L${k - 8},-628Z`} fill={tieColor(paint)} />}
      <path d={`M${l - 4},-668 L${l - 30},-610 L${c - 2},-466 L${c - 26},-580Z M${r + 4},-670 L${r + 30},-612 L${c + 2},-466 L${c + 26},-582Z`} fill={paint.shade} />
      <path d={`M${c},-468 V-326`} {...line} stroke={paint.shade} strokeWidth={8} />
      {[-440, -394].map((y) => (
        <circle key={y} cx={c + 16} cy={y} r={9} fill={paint.shade} />
      ))}
      <path d={facing === "front" ? "M-86,-412 h46 M40,-412 h46" : "M-96,-412 h34 M34,-414 h52"} {...line} stroke={paint.shade} strokeWidth={8} />
    </g>
  );
};

const Shirt: React.FC<{ facing: Facing; paint: Paint }> = ({ facing, paint }) => {
  const c = center(facing);
  const k = throat(facing);
  return (
    <g>
      <path d={`M${k - 14},-650 L${c - 14},-538 V-352 M${k + 14},-650 L${c + 14},-538 V-352`} {...line} stroke={paint.shade} strokeWidth={4} />
      {[-600, -538, -476, -414].map((y) => (
        <circle key={y} cx={y === -600 ? (k + c) / 2 : c} cy={y} r={6} fill="#fff" />
      ))}
      <path d={facing === "front" ? "M34,-566 h54 v44 q-27,16 -54,0Z" : "M2,-566 h56 v44 q-28,16 -56,0Z"} {...line} stroke={paint.shade} strokeWidth={5} />
    </g>
  );
};

/** ズボンに入れたシャツのベルトと、パーカーのすそのゴム */
const Waist: React.FC<{ facing: Facing; clothes: Top; paint: Paint }> = ({ facing, clothes, paint }) => {
  const c = center(facing);
  return clothes === "shirt" ? (
    <g>
      <path d="M-160,-362 H160 V-290 H-160Z" fill="#2b2630" />
      <rect x={c - 17} y={-358} width={34} height={28} rx={4} fill="#c3c8d2" />
    </g>
  ) : (
    <path d="M-160,-366 H160 V-290 H-160Z" fill={paint.shade} />
  );
};

const Hoodie: React.FC<{ facing: Facing; paint: Paint }> = ({ facing, paint }) => {
  const c = center(facing);
  const k = throat(facing);
  return (
    <g>
      <path d={`M${c - 62},-452 L${c + 62},-452 L${c + 90},-376 L${c - 90},-376Z`} {...line} stroke={paint.shade} strokeWidth={8} />
      <path d={`M${k - 20},-628 q-6,40 0,86 M${k + 20},-628 q6,40 0,80`} {...line} stroke="#f2f0ec" strokeWidth={7} />
    </g>
  );
};

const Blouse: React.FC<{ facing: Facing; paint: Paint }> = ({ facing, paint }) => {
  const c = center(facing);
  const k = throat(facing);
  return (
    <g>
      <path d={`M${k},-640 L${c},-540 V-340`} {...line} stroke={paint.shade} strokeWidth={5} />
      {[-590, -520, -450].map((y) => (
        <circle key={y} cx={(y === -590 ? (k + c) / 2 : c) + 12} cy={y} r={6} fill="#fff" />
      ))}
      <path d={`M${c - 90},-372 Q${c},-350 ${c + 90},-372`} {...line} stroke={paint.shade} strokeWidth={10} />
    </g>
  );
};

const Cardigan: React.FC<{ facing: Facing; paint: Paint }> = ({ facing, paint }) => {
  const c = center(facing);
  const k = throat(facing);
  return (
    <g>
      <path d={`M${k - 52},-670 L${k + 52},-670 L${c},-500Z`} fill="#fff" />
      <path d={`M${k - 56},-668 L${c},-496 L${k + 56},-668 M${c},-496 V-326`} {...line} stroke={paint.shade} strokeWidth={12} />
      {[-462, -416, -370].map((y) => (
        <circle key={y} cx={c + 18} cy={y} r={8} fill={paint.shade} />
      ))}
    </g>
  );
};

export const Torso: React.FC<{ facing: Facing; clothes: Top; paint: Paint; id: string; female?: boolean }> = ({ facing, clothes, paint, id, female }) => (
  <g>
    {/* フードは首の後ろに見える */}
    {clothes === "hoodie" && (
      <path
        d={facing === "front" ? "M-98,-652 C-132,-728 132,-728 98,-652Z" : "M-62,-652 C-60,-712 134,-760 122,-648Z"}
        fill={paint.shade}
      />
    )}
    <path d={JACKET[facing]} fill={paint.color} />
    <clipPath id={`${id}-jacket`}>
      <path d={JACKET[facing]} />
    </clipPath>
    <g clipPath={`url(#${id}-jacket)`}>
      {/* 奥の面の影 */}
      {facing === "diagonal" && <path d="M70,-680 C130,-580 90,-430 80,-300 L160,-300 L160,-680Z" fill={paint.shade} opacity={0.55} />}
      {clothes === "down" &&
        [-590, -522, -454, -386].map((y) => <path key={y} d={`M-150,${y - 6} Q-20,${y + 22} 150,${y - 14}`} {...line} stroke={paint.shade} strokeWidth={8} />)}
      {(clothes === "shirt" || clothes === "hoodie") && <Waist facing={facing} clothes={clothes} paint={paint} />}
    </g>
    {/* 正面向きは腕が胴の後ろにあるので、同じ色の境目に線を引く */}
    {facing === "front" && (
      <path d="M-118,-636 C-132,-590 -126,-460 -110,-332 M118,-636 C132,-590 126,-460 110,-332" {...line} stroke={paint.shade} strokeWidth={6} />
    )}
    {clothes === "suit" && <Suit facing={facing} paint={paint} female={female} />}
    {clothes === "blouse" && <Blouse facing={facing} paint={paint} />}
    {clothes === "cardigan" && <Cardigan facing={facing} paint={paint} />}
    {clothes === "shirt" && <Shirt facing={facing} paint={paint} />}
    {clothes === "hoodie" && <Hoodie facing={facing} paint={paint} />}
    {clothes === "down" && (
      <g>
        <path d={`M${throat(facing)},-640 L${center(facing)},-560 V-322`} {...line} stroke="#9aa0ac" strokeWidth={8} />
        <path d={`M${throat(facing)},-636 l-6,26 h13Z`} fill="#c3c8d2" />
        <path d="M-92,-440 l34,48 M70,-440 l-20,50" {...line} stroke="#9aa0ac" strokeWidth={6} />
      </g>
    )}
  </g>
);

/** えり。あごの下に重ねるので、頭より後に描く */
export const Collar: React.FC<{ facing: Facing; clothes: Top; paint: Paint }> = ({ facing, clothes, paint }) => {
  if (clothes === "down") {
    const d = facing === "front"
      ? "M-80,-692 C-56,-668 -16,-652 0,-636 C-40,-630 -80,-646 -90,-668Z M80,-692 C56,-668 16,-652 0,-636 C40,-630 80,-646 90,-668Z"
      : "M-68,-690 C-52,-668 -4,-650 -4,-636 C-44,-630 -72,-650 -76,-668Z M-4,-646 C20,-656 44,-676 66,-712 L76,-668 C54,-642 16,-626 -4,-636Z";
    return <path d={d} fill={paint.color} stroke={paint.shade} strokeWidth={6} strokeLinejoin="round" />;
  }
  if (clothes === "hoodie") {
    return (
      <path
        d={facing === "front" ? "M-62,-676 C-36,-630 36,-630 62,-676 L76,-662 C50,-604 -50,-604 -76,-662Z" : "M-66,-672 C-46,-632 14,-630 58,-690 L74,-672 C30,-606 -58,-602 -80,-656Z"}
        fill={paint.shade}
      />
    );
  }
  if (clothes === "cardigan") {
    const c = throat(facing);
    return <path d={`M${c - 46},-672 Q${c},-612 ${c + 46},-672`} {...line} stroke="#fff" strokeWidth={16} />;
  }
  if (clothes === "blouse") {
    const c = throat(facing);
    return <path d={`M${c - 54},-684 C${c - 66},-636 ${c - 18},-620 ${c},-652 C${c + 18},-620 ${c + 66},-636 ${c + 54},-684 C${c + 20},-660 ${c - 20},-660 ${c - 54},-684Z`} fill="#fff" stroke="#cfd6de" strokeWidth={4} />;
  }
  // スーツは白いシャツのえり、シャツは服と同じ色のえり
  const suit = clothes === "suit";
  return (
    <path
      d={facing === "front" ? "M-52,-692 L0,-652 L-38,-628Z M52,-692 L0,-652 L38,-628Z" : "M-48,-690 L-6,-650 L-48,-628Z M50,-698 L-6,-650 L36,-626Z"}
      fill={suit ? "#fff" : paint.color}
      stroke={suit ? "#cfd6de" : paint.shade}
      strokeWidth={suit ? 4 : 6}
      strokeLinejoin="round"
    />
  );
};
