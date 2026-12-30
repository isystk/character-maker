/** キャラメーカーの画面 */
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { OPTIONS, Paint } from "../recipe";
import { Character as NewCharacter, faceView, FULL_VIEW } from "../v2/Character";
import { motionAt } from "../v2/motion";
import { Animal } from "../v2/Animal";
import { ANIMALS, DrawnPerson, ItemName, MarkName, Mood, PoseName } from "../v2/persons";
import {
  ITEM_CHOICES, MARK_CHOICES,
  DEFAULT_STATE, effective, ENABLED_PERSONS, EXPRESSION_CHOICES, Facing, FACINGS, isAnimal, parseState, Person, PERSON_CHOICES, pickPerson, POSE_CHOICES, State, support, View, VIEWS,
} from "./state";
import { Choices, download, toPng } from "./ui";

/** 動かしている間だけ、まばたき・口の開き・呼吸を返す */
const useMotion = (on: boolean) => {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!on) return;
    const start = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      setSeconds((now - start) / 1000);
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [on]);
  return on ? motionAt(seconds) : { blink: false, talk: 0, breath: 0 };
};

const App = () => {
  const [state, setState] = useState<State>(DEFAULT_STATE);
  const [message, setMessage] = useState("");
  const [moving, setMoving] = useState(false);
  const motion = useMotion(moving);
  const set = (patch: Partial<State>) => setState((s) => ({ ...s, ...patch }));
  const setRecipe = (key: string, v: string) => setState((s) => ({ ...s, recipe: { ...s.recipe, [key]: v } as State["recipe"] }));
  const now = effective(state);
  const allowed = support(state);
  const name = `character-${state.person}-${now.facing}-${now.pose}-${now.expression}`;

  const savePng = async () => {
    try {
      download(await toPng(document.querySelector<SVGSVGElement>("#preview svg")!), `${name}.png`);
      setMessage("PNG を保存しました");
    } catch (e) {
      setMessage(String(e));
    }
  };
  const load = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      setState(parseState(await file.text()));
      setMessage("設定を読み込みました");
    } catch (e) {
      setMessage(`読み込めません: ${e instanceof Error ? e.message : e}`);
    }
    input.value = "";
  };

  /** 色と眼鏡の項目は、全部選べる */
  const colors = (key: "fur" | "skin" | "hairColor" | "glasses" | "topColor" | "bottomColor") => (
    <Choices title={OPTIONS[key].label} values={OPTIONS[key].values as Record<string, Paint>} value={state.recipe[key]} onPick={(v) => setRecipe(key, v)} />
  );
  /** 形の項目は、選んだ人物の候補だけを出す */
  const shape = (key: "hair" | "build" | "top" | "bottom") => {
    const all: Record<string, { label: string }> = OPTIONS[key].values;
    const values = Object.fromEntries(Object.entries(all).filter(([k]) => (allowed[key] as string[]).includes(k)));
    return <Choices title={OPTIONS[key].label} values={values} value={now[key]} onPick={(v) => setRecipe(key, v)} />;
  };

  return (
    <main>
      <section className="stage">
        <div id="preview">
          {isAnimal(state.person) ? (
            <Animal kind={state.person} fur={now.fur} facing={now.facing} pose={now.pose} mood={now.expression}
              view={now.view === "face" ? ANIMALS[state.person].face : FULL_VIEW} flip={state.flip} item={state.item} mark={state.mark} text={state.text} {...motion} />
          ) : (
            <NewCharacter person={state.person as DrawnPerson} facing={now.facing} pose={now.pose} mood={now.expression}
              hair={now.hair} top={now.top} build={now.build} bottom={now.bottom} glasses={now.glasses}
              colors={now} view={now.view === "face" ? faceView(state.person as DrawnPerson) : FULL_VIEW} flip={state.flip} item={state.item} mark={state.mark} text={state.text} {...motion} id="preview" />
          )}
        </div>
        <p>
          <button type="button" className="primary" onClick={savePng}>PNG を保存</button>
          <button type="button" onClick={() => download(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }), `${name}.json`)}>設定を保存</button>
          <label className="file">設定を読み込む<input type="file" accept=".json" onChange={(e) => load(e.target)} /></label>
        </p>
        <p role="status">{message}</p>
      </section>
      <section className="panel">
        <Choices title="人物" values={PERSON_CHOICES} value={state.person} enabled={ENABLED_PERSONS} onPick={(v) => setState((s) => pickPerson(s, v as Person))} />
        <Choices title="向き" values={FACINGS} value={now.facing} onPick={(v) => set({ facing: v as Facing })} />
        {isAnimal(state.person) ? (
          colors("fur")
        ) : (
          <>
            {colors("skin")}
            {shape("hair")}
            {colors("hairColor")}
            {colors("glasses")}
            {shape("build")}
            {shape("top")}
            {colors("topColor")}
            {shape("bottom")}
            {colors("bottomColor")}
          </>
        )}
        <Choices title="ポーズ" values={POSE_CHOICES} value={now.pose} onPick={(v) => set({ pose: v as PoseName })} />
        <Choices title="表情" values={EXPRESSION_CHOICES} value={now.expression} onPick={(v) => set({ expression: v as Mood })} />
        <Choices title="持ち物" values={ITEM_CHOICES} value={state.item} onPick={(v) => set({ item: v as ItemName })} />
        {state.item === "flip" && (
          <fieldset>
            <legend>フリップの文字</legend>
            <textarea rows={3} value={state.text} placeholder={"例: 被害額\n470億円"} onChange={(e) => set({ text: e.target.value })} />
          </fieldset>
        )}
        <Choices title="漫符" values={MARK_CHOICES} value={state.mark} onPick={(v) => set({ mark: v as MarkName })} />
        <Choices title="左右反転" values={{ normal: { label: "そのまま" }, flip: { label: "反転する" } }} value={state.flip ? "flip" : "normal"} onPick={(v) => set({ flip: v === "flip" })} />
        <Choices title="表示" values={VIEWS} value={now.view} onPick={(v) => set({ view: v as View })} />
        <Choices title="動き" values={{ stop: { label: "止める" }, move: { label: "動きを見る" } }} value={moving ? "move" : "stop"} onPick={(v) => setMoving(v === "move")} />
      </section>
    </main>
  );
};

createRoot(document.getElementById("root")!).render(<App />);
