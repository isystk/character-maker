/** 新しい画風の人物。向きが変わっても、色と顔の部品は同じものを使う */
import React from "react";
import { OPTIONS } from "../recipe";
import { Arm, Collar, Leg, Point, Torso } from "./Body";
import { BackHair, Head } from "./Head";
import { Item, ITEM_HALF, Mark } from "./Item";
import { HOLD, POSES } from "./poses";
import { Bottom, Build, Colors, DRAWN, DrawnPerson, Facing, Glasses, Hair, ItemName, MarkName, Mood, PoseName, Top } from "./persons";

/** 体型による、胴と手足の幅の倍率。頭は変えない */
const WIDTH: Record<Build, number> = { slim: 0.86, normal: 1, sturdy: 1.2 };


/** 向きごとの体の位置。arm は [奥（画面の左）, 手前（画面の右）] の肩 */
const BODY: Record<Facing, { shoulders: [Point, Point]; legs: [Point, Point, Point][]; neck: string }> = {
  front: {
    shoulders: [[-112, -610], [112, -610]],
    legs: [
      [[-46, -340], [-50, -188], [-52, -46]],
      [[46, -340], [50, -188], [52, -46]],
    ],
    neck: "M-48,-716 L48,-716 L46,-640 L-46,-640Z",
  },
  diagonal: {
    shoulders: [[-86, -614], [94, -606]],
    legs: [
      [[44, -340], [54, -190], [60, -50]],
      [[-44, -340], [-54, -186], [-60, -44]],
    ],
    neck: "M-52,-714 L46,-724 L50,-648 L-40,-640Z",
  },
};

export const FULL_VIEW = "-300 -1090 600 1150";
export const FACE_VIEW = "-260 -1090 520 500";
/** 子供は頭の位置が低いので、顔のアップの範囲を変える */
export const faceView = (person: DrawnPerson) => ("child" in DRAWN[person] ? "-220 -860 440 424" : FACE_VIEW);

/** 頭を大きくするときの中心は首元 */

export type CharacterProps = {
  person: DrawnPerson;
  facing: Facing;
  pose: PoseName;
  mood: Mood;
  colors: Colors;
  id: string;
  /** 指定が無ければ、その人物の最初の候補 */
  hair?: Hair;
  top?: Top;
  build?: Build;
  bottom?: Bottom;
  glasses?: Glasses;
  view?: string;
  flip?: boolean;
  blink?: boolean;
  talk?: number;
  /** 呼吸で上半身が下がる量 */
  breath?: number;
  item?: ItemName;
  mark?: MarkName;
  /** フリップの文字。改行で行を分ける */
  text?: string;
};

export const Character: React.FC<CharacterProps> = (props) => {
  const { person, facing, pose, mood, colors, id, view = FULL_VIEW, flip, blink, talk, breath = 0 } = props;
  const spec = DRAWN[person];
  const { hair: style = spec.hairs[0], top: clothes = spec.tops[0], build = spec.builds[0], bottom = spec.bottoms[0], glasses = "none" } = props;
  const female = "female" in spec;
  const width = WIDTH[build] * ("female" in spec ? 0.9 : 1);
  const child = "child" in spec;
  const bare = bottom === "skirt" || bottom === "shorts";
  const { item = "none", mark = "none", text } = props;
  const holding = item !== "none";
  // 物を持つときは、腕だけを両手で持つ形にする。頭の傾きは選んだポーズのまま
  const p = holding ? { ...POSES[pose][facing], ...HOLD } : POSES[pose][facing];
  const itemX = facing === "front" ? 0 : -20;
  const sit = pose === "sit";
  const headAt = `translate(0,${-846 + (p.headDy ?? 0)}) rotate(${p.tilt ?? 0} 0 130)${child ? " translate(0,150) scale(1.2) translate(0,-130)" : ""}`;
  const wide = ([x, y]: Point): Point => [x * width, y];
  const body = BODY[facing];
  const skin = OPTIONS.skin.values[colors.skin];
  const hair = OPTIONS.hairColor.values[colors.hairColor];
  const top = OPTIONS.topColor.values[colors.topColor];
  const pants = OPTIONS.bottomColor.values[colors.bottomColor];
  const front = facing === "front";
  // 座るときは上半身を下げ、ももを手前へ出す
  const drop = sit ? 140 : 0;
  const upper = `translate(0,${breath + drop})`;
  const legs: [Point, Point, Point][] = !sit
    ? body.legs
    : front
      ? [[[-46, -200], [-92, -184], [-84, -46]], [[46, -200], [92, -184], [84, -46]]]
      : [[[44, -200], [-62, -196], [-54, -50]], [[-30, -198], [-134, -188], [-132, -44]]];
  const shadeLeg = (i: number, paint: typeof skin) => (!front && sit && i === 0 ? { ...paint, color: paint.shade } : paint);
  const arms = { clothes, width, skin };
  const [farShoulder, nearShoulder] = body.shoulders.map(wide);
  // 正面向きの腕は胴の後ろに描く（手前に描くと猫背に見える）。胸や頭へ手を持っていくポーズだけ手前にする
  const gesture = holding || (pose !== "stand" && pose !== "call");
  const nearArm = <Arm shoulder={nearShoulder} {...p.near} {...arms} mirror={front} paint={top} />;
  const farLayer = p.farLayer ?? "back";
  // 胴の後ろにある奥の腕だけ影の色にする。手前に出した腕は服と同じ色
  const farArm = <Arm shoulder={farShoulder} {...p.far} {...arms} paint={!front && farLayer === "back" ? { ...top, color: top.shade } : top} />;
  const nearLayer = p.nearLayer ?? (!front || gesture ? "body" : "back");
  const scale = `scale(${width},1)`;
  // 座ると、スカートと半ズボンは縦に縮む
  const hips = sit ? `${scale} translate(0,-220) scale(1,0.5) translate(0,360)` : scale;
  const phoneX = front ? 0 : -36;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={view} width="100%" height="100%">
      <g transform={`scale(${(flip ? -1 : 1) * (child ? 0.74 : 1)},${child ? 0.74 : 1})`}>
        {!front && farLayer === "back" && <g transform={upper}>{farArm}</g>}
        {sit && <path d={front ? "M-130,-176 H130 V-150 H-130Z M-108,-150 V40 M108,-150 V40" : "M-60,-176 H150 V-150 H-60Z M-36,-150 V36 M126,-150 V36"} fill="#8a6a4c" stroke="#8a6a4c" strokeWidth={18} strokeLinejoin="round" />}
        {legs.map(([hip, knee, ankle], i) => (
          // 斜め向きは奥の脚を先に描く。脚が重なる座る姿勢だけ、奥の脚を影の色にする
          <Leg key={i} hip={wide(hip)} knee={wide(knee)} ankle={wide(ankle)} facing={facing} width={width} paint={shadeLeg(i, bare ? skin : pants)} />
        ))}
        {bottom === "shorts" && (
          <path transform={hips} d={front ? "M-96,-360 L96,-360 L100,-228 L12,-228 L0,-290 L-12,-228 L-100,-228Z" : "M-98,-362 L96,-358 L98,-228 L12,-226 L0,-288 L-14,-226 L-98,-230Z"} fill={pants.color} stroke={pants.shade} strokeWidth={6} strokeLinejoin="round" />
        )}
        {bottom === "skirt" && (
          <path transform={hips} d={front ? "M-104,-360 L104,-360 L126,-214 Q0,-192 -126,-214Z" : "M-106,-362 L104,-358 L122,-216 Q0,-190 -124,-214Z"} fill={pants.color} stroke={pants.shade} strokeWidth={6} strokeLinejoin="round" />
        )}
        <g transform={upper}>
          <g transform={headAt}>
            <BackHair facing={facing} style={style} hair={hair} />
          </g>
          {/* 首は服の奥に描き、えりの開いた所だけ見せる */}
          <g transform={scale}>
            <path d={body.neck} fill={skin.shade} />
          </g>
          {front && farLayer === "back" && farArm}
          {nearLayer === "back" && nearArm}
          <g transform={scale}>
            <Torso facing={facing} clothes={clothes} paint={top} id={id} female={female} />
          </g>
          <g transform={headAt}>
            <Head facing={facing} mood={mood} style={style} female={female} child={child} old={spec.old} skin={skin} hair={hair} blink={blink} talk={talk} glasses={glasses} />
          </g>
          <g transform={scale}>
            <Collar facing={facing} clothes={clothes} paint={top} />
          </g>
          {farLayer === "body" && farArm}
          {nearLayer === "body" && nearArm}
          {!holding && pose === "cross" && (
            // 下になる手は、指先だけが上の腕の内側の縁にかかる。原点は指の付け根
            <path data-part="fingers" transform={`translate(${wide(nearShoulder)[0] - (front ? 18 : 22)},-524) rotate(-8)`} d="M0,-17 H14 a6,6 0 0 1 0,12 a6,6 0 0 1 0,12 a5,5 0 0 1 -2,11 H0Z M14,-5 H5 M14,7 H5" fill={skin.color} stroke={skin.shade} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
          )}
          {!holding && pose === "phone" && (
            <g transform={`translate(${phoneX},-556) rotate(${front ? 0 : -12})`}>
              <rect x={-36} y={-50} width={72} height={104} rx={11} fill="#29272e" />
              <circle cx={0} cy={-34} r={5} fill="#5d5a66" />
            </g>
          )}
          {farLayer === "head" && farArm}
          {nearLayer === "head" && nearArm}
          {item !== "none" && (
            <g transform={`translate(${itemX},-500)`}>
              <Item item={item} text={text} mirrored={flip} />
              {/* 手は物の後ろに隠し、縁にかかる指だけを見せる */}
              {[-1, 1].map((s) => (
                <g key={s} transform={`translate(${s * ITEM_HALF[item]},8) scale(${-s},1)`} fill={skin.color} stroke={skin.shade} strokeWidth={3}>
                  <rect x={-18} y={-30} width={48} height={20} rx={10} />
                  <rect x={-18} y={-10} width={52} height={20} rx={10} />
                  <rect x={-18} y={10} width={46} height={20} rx={10} />
                </g>
              ))}
            </g>
          )}
          {mark !== "none" && (
            <g transform={headAt}>
              <g transform="translate(168,-150)">
                <Mark mark={mark} mirrored={flip} />
              </g>
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};
