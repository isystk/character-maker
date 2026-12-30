/** 向きごとのポーズ。near は画面の右の腕、far は左の腕。角度は真下が 0、画面の右回りが正 */
import { ArmPose } from "./Body";
import { Facing, PoseName } from "./persons";

export type Posed = {
  near: ArmPose;
  far: ArmPose;
  /** 腕を描く位置。body は胴の手前、head は頭の手前。指定が無ければ、奥の腕も正面の両腕も胴の後ろ */
  nearLayer?: "head";
  farLayer?: "body" | "head";
  tilt?: number;
  /** 頭を下げる量 */
  headDy?: number;
};

const hang = (side: 1 | -1): ArmPose => (side === 1 ? { upper: 12, fore: 2, hand: "relaxed" } : { upper: -16, fore: -8, hand: "relaxed" });
const arm = (upper: number, fore: number, foreLen?: number, hand: ArmPose["hand"] = "relaxed"): ArmPose => ({ upper, fore, foreLen, hand });
/** 左右対称の腕 */
const pair = (upper: number, fore: number, foreLen?: number) => ({ near: arm(upper, fore, foreLen), far: arm(-upper, -fore, foreLen) });

/** 物を両手で持つ腕。手は持ち物の後ろに隠れるので描かない */
export const HOLD: Pick<Posed, "near" | "far" | "nearLayer" | "farLayer"> = {
  near: arm(14, -110, 110, "none"),
  far: arm(-14, 110, 110, "none"),
  nearLayer: undefined,
  farLayer: "body",
};

const call: Posed = { near: { upper: 58, fore: -168, upperLen: 122, foreLen: 174, hand: "phone" }, far: hang(-1), tilt: 6 };
const stand: Posed = { near: hang(1), far: hang(-1) };

export const POSES: Record<PoseName, Record<Facing, Posed>> = {
  stand: { front: { near: hang(1), far: arm(-12, -2) }, diagonal: stand },
  sit: {
    front: { ...pair(14, -30), farLayer: "body" },
    diagonal: { near: arm(8, -44), far: arm(-20, -34), farLayer: "body" },
  },
  point: {
    front: { near: arm(30, 155, 130, "point"), far: arm(-12, -2) },
    diagonal: { near: hang(1), far: arm(-30, -150, 130, "point"), farLayer: "body" },
  },
  cross: {
    front: { near: arm(14, -97, 180), far: arm(-14, 104, 170, "none"), farLayer: "body" },
    diagonal: { near: arm(10, -95, 180), far: arm(-12, 96, 165, "none"), farLayer: "body" },
  },
  phone: {
    front: { ...pair(18, -124, 120), farLayer: "body", headDy: 14 },
    diagonal: { near: arm(14, -118, 140), far: arm(-20, 110, 100), farLayer: "body", headDy: 14 },
  },
  call: { front: call, diagonal: call },
  headHold: {
    front: { ...pair(115, -153, 170), nearLayer: "head", farLayer: "head", headDy: 16 },
    diagonal: { near: arm(105, -156, 180), far: arm(-105, 156, 175), nearLayer: "head", farLayer: "head", headDy: 16 },
  },
  // 片手をあごに当て、もう片方の腕を胸の下に回して肘を支える
  chin: {
    front: { near: arm(-16, -163, 163), far: arm(-10, 91, 190, "none"), nearLayer: "head", farLayer: "body", tilt: 7, headDy: 8 },
    diagonal: { near: arm(-21, -156, 174), far: arm(-10, 90, 155, "none"), nearLayer: "head", farLayer: "body", tilt: 7, headDy: 8 },
  },
};
