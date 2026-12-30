/** 確認用。一覧は2つの向きの全身と表情、動画はまばたきと口パク */
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Character, FACE_VIEW, faceView } from "./Character";
import { motionAt } from "./motion";
import { DRAWN, DrawnPerson, Mood, MOODS } from "./persons";

export const SHEET_WIDTH = 1600;
export const SHEET_HEIGHT = 1260;
export const MOTION_WIDTH = 1040;
export const MOTION_HEIGHT = 660;
export const VARIANTS_WIDTH = 1560;
export const VARIANTS_HEIGHT = 1450;

const BUST_VIEW = "-260 -1090 520 660";
const FACINGS = { front: "正面向き", diagonal: "斜め向き" } as const;
const facings = Object.keys(FACINGS) as (keyof typeof FACINGS)[];
const page = { width: "100%", height: "100%", background: "#e9ebee", fontFamily: "sans-serif", fontSize: 22, color: "#333", textAlign: "center" } as const;
const man = { person: "adultMan", pose: "stand", colors: DRAWN.adultMan.colors } as const;

export const Sheet: React.FC = () => (
  <div style={page}>
    <div style={{ display: "flex", height: 720, justifyContent: "center" }}>
      {facings.map((facing) => (
        <div key={facing} style={{ width: 480 }}>
          <div style={{ height: 40, lineHeight: "40px" }}>{`成人男性・${FACINGS[facing]}`}</div>
          <div style={{ height: 680 }}>
            <Character {...man} facing={facing} mood="calm" id={facing} />
          </div>
        </div>
      ))}
    </div>
    {facings.map((facing) => (
      <div key={facing} style={{ display: "flex", height: 270 }}>
        {(Object.keys(MOODS) as Mood[]).map((mood) => (
          <div key={mood} style={{ width: 200 }}>
            <div style={{ height: 230 }}>
              <Character {...man} facing={facing} mood={mood} view={FACE_VIEW} id={`${facing}-${mood}`} />
            </div>
            <div>{MOODS[mood]}</div>
          </div>
        ))}
      </div>
    ))}
  </div>
);

const LABELS = {
  short: "短髪", side: "七三分け", medium: "少し長め", pixie: "ショート", bob: "ボブ", long: "ロング", thin: "薄毛", bun: "お団子",
  suit: "スーツ", shirt: "シャツ", hoodie: "パーカー", blouse: "ブラウス", cardigan: "カーディガン", down: "ダウン",
  normal: "ふつう", slim: "細身", sturdy: "がっしり", pants: "ズボン", skirt: "スカート", shorts: "半ズボン",
};

/** 髪型・服装・体型・下の服の候補を、2つの向きで並べる */
const VariantPage: React.FC<{ person: DrawnPerson }> = ({ person }) => {
  const { hairs, tops, builds, bottoms, colors } = DRAWN[person];
  const rows = [
    { height: 330, view: faceView(person), items: hairs.map((hair) => ({ key: hair, props: { hair } })) },
    { height: 560, view: undefined, items: tops.map((top) => ({ key: top, props: { top } })) },
    { height: 560, view: undefined, items: builds.map((build) => ({ key: build, props: { build } })) },
    // 下の服は候補が2つ以上ある人物だけ
    ...(bottoms.length > 1 ? [{ height: 560, view: undefined, items: bottoms.map((bottom) => ({ key: bottom, props: { bottom } })) }] : []),
  ];
  return (
    <div style={page}>
      {rows.map((row, i) => (
        <div key={i} style={{ display: "flex", height: row.height }}>
          {row.items.map(({ key, props }) => (
            <div key={key} style={{ width: VARIANTS_WIDTH / 3 }}>
              <div style={{ display: "flex", height: row.height - 40 }}>
                {facings.map((facing) => (
                  <div key={facing} style={{ width: VARIANTS_WIDTH / 6 }}>
                    <Character {...man} person={person} colors={colors} {...props} facing={facing} mood="calm" view={row.view} id={`${key}-${facing}-${i}`} />
                  </div>
                ))}
              </div>
              <div>{LABELS[key]}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
export const Variants: React.FC = () => <VariantPage person="adultMan" />;
export const WomanVariants: React.FC = () => <VariantPage person="adultWoman" />;
export const BoyVariants: React.FC = () => <VariantPage person="boy" />;
export const GirlVariants: React.FC = () => <VariantPage person="girl" />;
export const OldManVariants: React.FC = () => <VariantPage person="oldMan" />;
export const OldWomanVariants: React.FC = () => <VariantPage person="oldWoman" />;

export const Motion: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const move = motionAt(frame / fps);
  return (
    <div style={{ ...page, display: "flex" }}>
      {facings.map((facing) => (
        <div key={facing} style={{ width: MOTION_WIDTH / 2, height: MOTION_HEIGHT }}>
          <Character {...man} {...move} facing={facing} mood="calm" view={BUST_VIEW} id={facing} />
        </div>
      ))}
    </div>
  );
};

/** 全員の全ポーズ。眼鏡の見え方も見るので、行ごとに「なし・丸・四角」を順に使う */
const PosePage: React.FC<{ facing: "front" | "diagonal" }> = ({ facing }) => (
  <div style={page}>
    {(Object.keys(DRAWN) as DrawnPerson[]).map((person, row) => (
      <div key={person} style={{ display: "flex", height: 330 }}>
        {DRAWN[person].poses.map((pose) => (
          <div key={pose} style={{ width: 220 }}>
            <Character person={person} facing={facing} pose={pose} mood="calm" colors={DRAWN[person].colors} glasses={(["none", "round", "square"] as const)[row % 3]} view="-320 -1090 640 1150" id={`${person}-${pose}`} />
          </div>
        ))}
      </div>
    ))}
  </div>
);
export const PosesFront: React.FC = () => <PosePage facing="front" />;
export const PosesDiagonal: React.FC = () => <PosePage facing="diagonal" />;
