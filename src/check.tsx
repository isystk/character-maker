/**
 * キャラの描画の検査。全ポーズ × 全選択肢を文字列に描画し、壊れた値と、効かない選択肢を見つける。
 * 実行: bash character_maker.sh check
 */
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DEFAULT_RECIPE, OPTIONS, Recipe } from "./recipe";
import { DEFAULT_STATE, effective, parseState, pickPerson, PERSON_CHOICES, State, support } from "./editor/state";
import { Character as CharacterV2, faceView } from "./v2/Character";
import { motionAt } from "./v2/motion";
import { Arm, Collar, Torso } from "./v2/Body";
import { LOOKS } from "./v2/Head";
import { Animal } from "./v2/Animal";
import { AnimalKey, ANIMALS } from "./v2/persons";
import { COLOR_KEYS, DRAWN, DrawnPerson, ItemName, ITEMS, MarkName, MARKS, MOODS, Mood, PERSONS } from "./v2/persons";

const failures: string[] = [];
let count = 0;
if (Object.keys(PERSONS).length !== 8) failures.push("人物6パターンと動物2種類でない");
// 動物（うさぎ、ねこ）
const FURS = Object.keys(OPTIONS.fur.values) as Recipe["fur"][];
if (FURS.length !== 5) failures.push("動物の肌の色が5種類でない");
if (Object.keys(ANIMALS).join() !== "rabbit,cat") failures.push("動物がうさぎとねこでない");
for (const kind of Object.keys(ANIMALS) as AnimalKey[]) {
  const spec = ANIMALS[kind];
  const svgs = new Set<string>();
  for (const facing of ["front", "diagonal"] as const) {
    for (const pose of DRAWN.adultMan.poses) {
      const draw = (extra: Partial<React.ComponentProps<typeof Animal>> = {}) =>
        renderToStaticMarkup(<Animal kind={kind} fur={spec.fur} facing={facing} pose={pose} mood="calm" {...extra} />);
      const at = `${kind} ${facing} ${pose}`;
      const base = draw();
      svgs.add(base);
      const moods = new Set((Object.keys(MOODS) as Mood[]).map((mood) => draw({ mood })));
      count += moods.size;
      if (moods.size !== Object.keys(MOODS).length) failures.push(`${at}: 同じ絵になる表情がある`);
      if ([...moods].some((svg) => /NaN|undefined|Infinity/.test(svg))) failures.push(`${at}: 壊れた値がある`);
      if (new Set(FURS.map((fur) => draw({ fur }))).size !== FURS.length) failures.push(`${at}: 同じ絵になる色がある`);
      for (const extra of [{ flip: true }, { blink: true }, { talk: 0.8 }, { breath: 4 }] as const) {
        if (draw(extra) === base) failures.push(`${at}: ${Object.keys(extra)[0]} が効かない`);
      }
    }
  }
  if (svgs.size !== 16) failures.push(`${kind}: 向きかポーズで同じ絵になる`);
  // 顔のアップは、PNG に保存しても口が切れない範囲にする（口の下端は約 -330）
  const [, top, , height] = spec.face.split(" ").map(Number);
  if (top + height < -280) failures.push(`${kind}: 顔のアップで口が切れる`);
  const picked = pickPerson(DEFAULT_STATE, kind);
  if (picked.person !== kind || picked.recipe.fur !== spec.fur) failures.push(`${kind}: 選んでも、その動物の最初の色にならない`);
  if (JSON.stringify({ ...picked.recipe, fur: DEFAULT_STATE.recipe.fur }) !== JSON.stringify(DEFAULT_STATE.recipe)) failures.push(`${kind}: 人の色や服の設定が変わる`);
  if (Object.values(support(picked)).some((values) => values.length)) failures.push(`${kind}: 髪型や服の候補がある`);
  const painted: State = { ...picked, recipe: { ...picked.recipe, fur: "gray" } };
  if (pickPerson(painted, kind) !== painted) failures.push(`${kind}: 同じ動物を選び直すと、色が戻る`);
  if (JSON.stringify(parseState(JSON.stringify(painted))) !== JSON.stringify(painted)) failures.push(`${kind}: 保存した色が読み込めない`);
}
const shapeOf = (kind: AnimalKey) => renderToStaticMarkup(<Animal kind={kind} fur="white" facing="front" pose="stand" mood="calm" />);
if (shapeOf("rabbit") === shapeOf("cat")) failures.push("うさぎとねこが同じ絵になる");
for (const person of Object.keys(DRAWN) as DrawnPerson[]) {
  const spec = DRAWN[person];
  for (const facing of spec.facings) {
    for (const pose of spec.poses) {
      const drawV2 = (extra: Partial<React.ComponentProps<typeof CharacterV2>> = {}) =>
        renderToStaticMarkup(<CharacterV2 person={person} facing={facing} pose={pose} mood="calm" colors={spec.colors} id="t" {...extra} />);
      const at = `${person} ${facing} ${pose}`;
      const base = drawV2();
      const seen = new Map<string, string>();
      for (const mood of Object.keys(MOODS) as Mood[]) {
        const svg = drawV2({ mood });
        count += 1;
        if (/NaN|undefined|Infinity/.test(svg)) failures.push(`${at} ${mood}: 壊れた値がある`);
        const same = seen.get(svg);
        if (same) failures.push(`${at}: 表情 ${same} と ${mood} が同じ絵になる`);
        seen.set(svg, mood);
      }
      for (const key of COLOR_KEYS) {
        const colored = new Set(Object.keys(OPTIONS[key].values).map((value) => drawV2({ colors: { ...spec.colors, [key]: value } })));
        if (colored.size !== Object.keys(OPTIONS[key].values).length) failures.push(`${at} ${key}: 同じ絵になる色がある`);
      }
      if (drawV2({ flip: true }) === base) failures.push(`${at}: 左右反転が効かない`);
      if (drawV2({ blink: true }) === base) failures.push(`${at}: まばたきが効かない`);
      if (drawV2({ talk: 0.8 }) === base) failures.push(`${at}: 口パクが効かない`);
      if (drawV2({ talk: 0.3 }) === drawV2({ talk: 0.8 })) failures.push(`${at}: 口の開き具合が変わらない`);
      if (drawV2({ breath: 4 }) === base) failures.push(`${at}: 呼吸が効かない`);
      if (new Set([base, drawV2({ glasses: "round" }), drawV2({ glasses: "square" })]).size !== 3) failures.push(`${at}: 眼鏡が変わらない`);
      // 髪型・服装・体型の全組み合わせが、違う絵になる
      const shapes = new Map<string, string>();
      for (const hair of spec.hairs) {
        for (const top of spec.tops) {
          for (const build of spec.builds) {
            for (const bottom of spec.bottoms) {
              const svg = drawV2({ hair, top, build, bottom });
              const label = `${hair}/${top}/${build}/${bottom}`;
              count += 1;
              if (/NaN|undefined|Infinity/.test(svg)) failures.push(`${at} ${label}: 壊れた値がある`);
              const same = shapes.get(svg);
              if (same) failures.push(`${at}: ${same} と ${label} が同じ絵になる`);
              shapes.set(svg, label);
            }
          }
        }
      }
    }
  }
  if (spec.facings.length === 2) {
    const [a, b] = spec.facings.map((facing) => renderToStaticMarkup(<CharacterV2 person={person} facing={facing} pose="stand" mood="calm" colors={spec.colors} id="t" />));
    if (a === b) failures.push(`${person}: 向きが変わらない`);
  }
}
for (const person of Object.keys(DRAWN) as DrawnPerson[]) {
  if (DRAWN[person].poses.length !== 8 || !DRAWN[person].poses.includes("chin")) failures.push(`${person}: あごに手を含む8種類のポーズでない`);
  for (const facing of DRAWN[person].facings) {
    const svgs = DRAWN[person].poses.map((pose) => renderToStaticMarkup(<CharacterV2 person={person} facing={facing} pose={pose} mood="calm" colors={DRAWN[person].colors} id="t" />));
    if (new Set(svgs).size !== svgs.length) failures.push(`${person} ${facing}: 同じ絵になるポーズがある`);
  }
}
// 影の色にするのは、胴の後ろにある奥の腕だけ。手前に出た腕は服と同じ色にする
for (const person of Object.keys(DRAWN) as DrawnPerson[]) {
  const { facings, poses, colors } = DRAWN[person];
  const shade = OPTIONS.topColor.values[colors.topColor].shade;
  // 腕の上下は、両端が丸い形（円弧が2つ）で描く
  const darkSleeve = new RegExp(`<path d="M[^"]*A[^"]*A[^"]*Z" fill="${shade}"`, "g");
  for (const facing of facings) {
    for (const pose of poses) {
      const svg = renderToStaticMarkup(<CharacterV2 person={person} facing={facing} pose={pose} mood="calm" colors={colors} id="t" />);
      const got = svg.match(darkSleeve)?.length ?? 0;
      const want = facing === "diagonal" && (pose === "stand" || pose === "call") ? 2 : 0;
      if (got !== want) failures.push(`${person} ${facing} ${pose}: 影の色の袖が ${got} 個（期待 ${want} 個）`);
    }
  }
}
// 首は服より先に描く（服の手前に描くと、首が服に乗って見える）
for (const person of Object.keys(DRAWN) as DrawnPerson[]) {
  for (const facing of DRAWN[person].facings) {
    const svg = renderToStaticMarkup(<CharacterV2 person={person} facing={facing} pose="stand" mood="calm" colors={DRAWN[person].colors} id="t" />);
    const neck = svg.indexOf(facing === "front" ? 'd="M-48,-716' : 'd="M-52,-714');
    if (neck < 0 || neck > svg.indexOf('id="t-jacket"')) failures.push(`${person} ${facing}: 首が服の手前にある`);
  }
}
// 脚を影の色にするのは、脚が重なる座る姿勢だけ
for (const person of Object.keys(DRAWN) as DrawnPerson[]) {
  const { poses, colors, bottoms } = DRAWN[person];
  const shades = [OPTIONS.skin.values[colors.skin].shade, OPTIONS.bottomColor.values[colors.bottomColor].shade];
  const darkLeg = new RegExp(`<path d="M[^"]*A[^"]*A[^"]*Z" fill="(${shades.join("|")})"`, "g");
  for (const bottom of bottoms) {
    for (const pose of poses) {
      const svg = renderToStaticMarkup(<CharacterV2 person={person} facing="diagonal" pose={pose} bottom={bottom} mood="calm" colors={colors} id="t" />);
      const got = svg.match(darkLeg)?.length ?? 0;
      const want = pose === "sit" ? 2 : 0;
      if (got !== want) failures.push(`${person} ${pose} ${bottom}: 影の色の脚が ${got} 個（期待 ${want} 個）`);
    }
  }
}
// えりと胸元の開きは、首の中心（正面は 0、斜めは 1）にそろえる
const middle = (xs: number[]) => (Math.min(...xs) + Math.max(...xs)) / 2;
for (const clothes of ["suit", "shirt", "hoodie", "down", "blouse", "cardigan"] as const) {
  for (const facing of ["front", "diagonal"] as const) {
    const neck = facing === "front" ? 0 : 1;
    const paint = OPTIONS.topColor.values.navy;
    const collar = renderToStaticMarkup(<svg><Collar facing={facing} clothes={clothes} paint={paint} /></svg>);
    const xs = [...collar.matchAll(/ d="([^"]*)"/g)].flatMap((d) => [...d[1].matchAll(/(-?\d+),-?\d+/g)].map((m) => Number(m[1])));
    if (Math.abs(middle(xs) - neck) > 10) failures.push(`${clothes} ${facing}: えりの中心が ${middle(xs)}`);
    const torso = renderToStaticMarkup(<svg><Torso facing={facing} clothes={clothes} paint={paint} id="t" /></svg>);
    const open = torso.match(/d="M(-?\d+),-6\d\d L(-?\d+),-6\d\d L-?\d+,-\d+Z" fill="#fff"/);
    if (open && Math.abs(middle([Number(open[1]), Number(open[2])]) - neck) > 10) failures.push(`${clothes} ${facing}: 胸元の中心が ${middle([Number(open[1]), Number(open[2])])}`);
  }
}
// 腕を組んで下になる手は隠すので、そで口も出さない（出すと突き出て見える）
const hidden = renderToStaticMarkup(<svg><Arm shoulder={[0, 0]} upper={0} fore={90} hand="none" clothes="suit" width={1} paint={OPTIONS.topColor.values.navy} skin={OPTIONS.skin.values.light} /></svg>);
if (hidden.includes('stroke="#fff"')) failures.push("手を描かない腕に、そで口がある");
// 腕を組むときは、下になる手の指先を上の腕に少しだけ出す
for (const person of Object.keys(DRAWN) as DrawnPerson[]) {
  const { facings, poses, colors } = DRAWN[person];
  for (const facing of facings) {
    for (const pose of poses) {
      const svg = renderToStaticMarkup(<CharacterV2 person={person} facing={facing} pose={pose} mood="calm" colors={colors} id="t" />);
      if (svg.includes('data-part="fingers"') !== (pose === "cross")) failures.push(`${person} ${facing} ${pose}: 組んだ手の指先が${pose === "cross" ? "無い" : "出ている"}`);
    }
  }
}
// 困惑は両まゆの内側を上げた八の字にする（片方だけ上げると、疑う顔に見える）。y は小さいほど上
const puzzled = LOOKS.puzzled;
if (puzzled.far || puzzled.near[0] >= puzzled.near[1]) failures.push("困惑のまゆが八の字でない");
const times = Array.from({ length: 300 }, (_, i) => motionAt(i / 30));
if (!times.some((m) => m.blink) || times.every((m) => m.blink)) failures.push("まばたきが切り替わらない");
if (!times.some((m) => m.talk > 0.4) || !times.some((m) => m.talk === 0)) failures.push("口パクに開閉と間が無い");

// 持ち物と漫符
const items = Object.keys(ITEMS) as ItemName[];
const marks = Object.keys(MARKS) as MarkName[];
if (items.join() !== "none,flip,money,document") failures.push("持ち物の候補が違う");
if (marks.join() !== "none,exclaim,question,sweat,anger") failures.push("漫符の候補が違う");
type Extra = { item?: ItemName; mark?: MarkName; text?: string; flip?: boolean };
const drawers: [string, (extra: Extra) => string][] = [
  ...(Object.keys(DRAWN) as DrawnPerson[]).flatMap((person) => (["front", "diagonal"] as const).map((facing): [string, (extra: Extra) => string] => [
    `${person} ${facing}`, (extra) => renderToStaticMarkup(<CharacterV2 person={person} facing={facing} pose="stand" mood="calm" colors={DRAWN[person].colors} id="t" {...extra} />),
  ])),
  ...(Object.keys(ANIMALS) as AnimalKey[]).flatMap((kind) => (["front", "diagonal"] as const).map((facing): [string, (extra: Extra) => string] => [
    `${kind} ${facing}`, (extra) => renderToStaticMarkup(<Animal kind={kind} fur={ANIMALS[kind].fur} facing={facing} pose="stand" mood="calm" {...extra} />),
  ])),
];
for (const [at, draw] of drawers) {
  for (const [label, svgs] of [["持ち物", items.map((item) => draw({ item }))], ["漫符", marks.map((mark) => draw({ mark }))]] as const) {
    count += svgs.length;
    if (new Set(svgs).size !== svgs.length) failures.push(`${at}: 同じ絵になる${label}がある`);
    if (svgs.some((svg) => /NaN|undefined|Infinity/.test(svg))) failures.push(`${at}: ${label}に壊れた値がある`);
  }
  const board = draw({ item: "flip", text: "470億円\n<被害>" });
  if (!board.includes(">470億円<") || !board.includes(">&lt;被害&gt;<")) failures.push(`${at}: フリップの文字が出ない`);
  // 左右反転しても、文字は裏返さない（反転を2回かけて戻す）
  const flipped = draw({ item: "flip", text: "あ", flip: true });
  if (!flipped.includes('data-part="upright" transform="scale(-1,1)"')) failures.push(`${at}: 反転するとフリップの文字が裏返る`);
}

// 画面の状態
const saved: State = { person: "oldMan", facing: "diagonal", recipe: { ...DEFAULT_RECIPE, hair: "long", top: "cardigan", glasses: "round" }, pose: "call", expression: "angry", view: "face", flip: true, item: "flip", mark: "sweat", text: "被害額" };
if (JSON.stringify(parseState(JSON.stringify(saved))) !== JSON.stringify(saved)) failures.push("保存した設定が、読み込みで同じに戻らない");
if (JSON.stringify(parseState('{"recipe":{"hair":"toString"},"person":"x","pose":"fly","expression":"x"}')) !== JSON.stringify(DEFAULT_STATE)) failures.push("知らない値が既定値にならない");
if (parseState('{"recipe":{},"pose":"phone"}').person !== "adultMan") failures.push("人物の無い古いファイルが、成人男性にならない");
if (parseState('{"recipe":{},"person":"classic"}').person !== "adultMan") failures.push("削除した画風の設定が、成人男性にならない");
if (parseState('{"recipe":{},"facing":"diagonal"}').person !== "oldMan") failures.push("人物の無い斜め向きのファイルが、老人男性にならない");

const pick = (state: State) => {
  const e = effective(state);
  return [e.facing, e.hair, e.top, e.pose, e.expression, e.view].join();
};
const expect = (label: string, state: State, want: string) => {
  if (pick(state) !== want) failures.push(`${label}: ${pick(state)}（期待 ${want}）`);
};
expect("老人男性は正面も描ける", { ...saved, facing: "front" }, "front,thin,cardigan,call,angry,face");
const oldMan = support(saved);
if (oldMan.hair.join() !== "thin,short,side" || oldMan.top.join() !== "cardigan,shirt,suit") failures.push("老人男性の候補が違う");
const oldWoman = support({ ...saved, person: "oldWoman" });
if (oldWoman.hair.join() !== "bun,pixie,bob" || oldWoman.top.join() !== "cardigan,blouse,hoodie" || oldWoman.bottom.join() !== "skirt,pants") failures.push("老人女性の候補が違う");
expect("成人男性も全ポーズを描ける", { ...saved, person: "adultMan", facing: "front" }, "front,short,suit,call,angry,face");
const candidates = support({ ...saved, person: "adultMan" });
if (candidates.hair.join() !== "short,side,medium") failures.push("成人男性の髪型の候補が違う");
if (candidates.top.join() !== "suit,shirt,hoodie") failures.push("成人男性の服の候補が違う");
if (candidates.build.join() !== "normal,slim,sturdy") failures.push("成人男性の体型の候補が違う");
const styled: State = { ...saved, person: "adultMan", facing: "front", recipe: { ...DEFAULT_RECIPE, hair: "medium", top: "hoodie", build: "slim" } };
if (JSON.stringify(parseState(JSON.stringify(styled))) !== JSON.stringify(styled)) failures.push("新しい髪型と服が、読み込みで同じに戻らない");
expect("新しい髪型と服を選べる", styled, "front,medium,hoodie,call,angry,face");

const woman: State = { ...saved, person: "adultWoman", facing: "front", recipe: { ...DEFAULT_RECIPE, hair: "pixie", top: "cardigan", bottom: "skirt" } };
const womanChoices = support(woman);
if (womanChoices.hair.join() !== "bob,pixie,long") failures.push("成人女性の髪型の候補が違う");
if (womanChoices.top.join() !== "suit,blouse,cardigan") failures.push("成人女性の服の候補が違う");
if (womanChoices.bottom.join() !== "pants,skirt") failures.push("成人女性の下の服の候補が違う");
if (JSON.stringify(parseState(JSON.stringify(woman))) !== JSON.stringify(woman)) failures.push("成人女性の設定が、読み込みで同じに戻らない");
expect("成人女性の髪型と服を選べる", woman, "front,pixie,cardigan,call,angry,face");

const boy = support({ ...saved, person: "boy" });
if (boy.hair.join() !== "short,medium,side" || boy.top.join() !== "hoodie,shirt,down" || boy.bottom.join() !== "shorts,pants") failures.push("男の子の候補が違う");
const girl = support({ ...saved, person: "girl" });
if (girl.hair.join() !== "bob,long,pixie" || girl.top.join() !== "blouse,cardigan,hoodie" || girl.bottom.join() !== "skirt,pants") failures.push("女の子の候補が違う");
const kid: State = { ...saved, person: "boy", facing: "front", recipe: { ...DEFAULT_RECIPE, hair: "side", top: "shirt", bottom: "shorts" } };
if (JSON.stringify(parseState(JSON.stringify(kid))) !== JSON.stringify(kid)) failures.push("子供の設定が、読み込みで同じに戻らない");
if (faceView("boy") === faceView("adultMan")) failures.push("子供の顔のアップが大人と同じ位置");
if ("classic" in PERSON_CHOICES) failures.push("削除した画風が残っている");

const old = pickPerson(DEFAULT_STATE, "oldMan");
if (old.recipe.hairColor !== "ash" || old.person !== "oldMan") failures.push("人物を選んでも、その人の色にならない");
if (pickPerson(old, "adultMan").recipe.hairColor !== "black") failures.push("人物を戻しても色が戻らない");

// 人物を切り替えると、髪型と服はその人物の最初の候補になる。体型と眼鏡は残す
const dressed: State = { ...DEFAULT_STATE, recipe: { ...DEFAULT_RECIPE, hair: "side", top: "hoodie", bottom: "pants", build: "sturdy", glasses: "round" } };
for (const person of Object.keys(DRAWN) as DrawnPerson[]) {
  if (person === dressed.person) continue;
  const { recipe } = pickPerson(dressed, person);
  const { hairs, tops, bottoms } = DRAWN[person];
  if (recipe.hair !== hairs[0] || recipe.top !== tops[0] || recipe.bottom !== bottoms[0]) failures.push(`${person}: 切り替えても前の人物の髪型と服が残る（${recipe.hair}/${recipe.top}/${recipe.bottom}）`);
  if (recipe.build !== "sturdy" || recipe.glasses !== "round") failures.push(`${person}: 切り替えで体型か眼鏡が変わる`);
}
if (pickPerson(dressed, dressed.person) !== dressed) failures.push("同じ人物を選び直すと、髪型と服が戻ってしまう");

let rejected = false;
try { parseState('{"a":1}'); } catch { rejected = true; }
if (!rejected) failures.push("無関係な JSON を受け付ける");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`OK: ${count} 通りを描画`);
