/** 動物の確認用の一覧。上からポーズ（種類×向き）、表情、色 */
import React from "react";
import { OPTIONS, Recipe } from "../recipe";
import { Animal } from "./Animal";
import { AnimalKey, ANIMALS, DRAWN, MOODS, Mood, PoseName } from "./persons";

const kinds = Object.keys(ANIMALS) as AnimalKey[];
const furs = Object.keys(OPTIONS.fur.values) as Recipe["fur"][];
const row = { display: "flex", height: 330 } as const;
const cell = { width: 220 } as const;

export const AnimalSheet: React.FC = () => (
  <div style={{ width: "100%", height: "100%", background: "#e9ebee" }}>
    {kinds.flatMap((kind) =>
      (["front", "diagonal"] as const).map((facing) => (
        <div key={`${kind}${facing}`} style={row}>
          {(DRAWN.adultMan.poses as PoseName[]).map((pose) => (
            <div key={pose} style={cell}>
              <Animal kind={kind} fur={ANIMALS[kind].fur} facing={facing} pose={pose} mood="calm" />
            </div>
          ))}
        </div>
      )),
    )}
    {kinds.map((kind, k) => (
      <div key={kind} style={row}>
        {(Object.keys(MOODS) as Mood[]).map((mood) => (
          <div key={mood} style={cell}>
            <Animal kind={kind} fur={ANIMALS[kind].fur} facing={k ? "diagonal" : "front"} pose="stand" mood={mood} view={ANIMALS[kind].face} />
          </div>
        ))}
      </div>
    ))}
    {kinds.map((kind) => (
      <div key={kind} style={row}>
        {furs.map((fur) => (
          <div key={fur} style={cell}>
            <Animal kind={kind} fur={fur} facing="front" pose="stand" mood="calm" />
          </div>
        ))}
      </div>
    ))}
  </div>
);
