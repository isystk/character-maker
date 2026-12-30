/** 画面の状態、人物ごとに選べる値、設定ファイル（JSON）の読み込み */
import { DEFAULT_RECIPE, OPTIONS, Recipe } from "../recipe";
import { DRAWN, DrawnPerson, ItemName, ITEMS, MarkName, MARKS, Mood, MOODS, PersonKey, PoseName, PERSONS, AnimalKey, ANIMALS } from "../v2/persons";

export const PERSON_CHOICES = PERSONS;
export const ENABLED_PERSONS = Object.keys(PERSONS);
export const isAnimal = (person: PersonKey): person is AnimalKey => person in ANIMALS;
export const FACINGS = { front: { label: "正面向き" }, diagonal: { label: "斜め向き" } };
export const VIEWS = { full: { label: "全身" }, face: { label: "顔のアップ" } };
export const POSE_CHOICES: Record<PoseName, { label: string }> = {
  stand: { label: "立つ" }, sit: { label: "座る" }, point: { label: "指さす" }, cross: { label: "腕を組む" },
  phone: { label: "スマホを見る" }, call: { label: "電話を耳に当てる" }, headHold: { label: "頭を抱える" }, chin: { label: "あごに手" },
};
export const EXPRESSION_CHOICES = Object.fromEntries(Object.entries(MOODS).map(([k, label]) => [k, { label }]));

const labeled = (names: Record<string, string>) => Object.fromEntries(Object.entries(names).map(([k, label]) => [k, { label }]));
export const ITEM_CHOICES = labeled(ITEMS);
export const MARK_CHOICES = labeled(MARKS);

export type Person = PersonKey;
export type Facing = keyof typeof FACINGS;
export type View = keyof typeof VIEWS;

export type State = { person: Person; facing: Facing; recipe: Recipe; pose: PoseName; expression: Mood; view: View; flip: boolean; item: ItemName; mark: MarkName; text: string };

export const DEFAULT_STATE: State = { person: "adultMan", facing: "front", recipe: DEFAULT_RECIPE, pose: "stand", expression: "calm", view: "full", flip: false, item: "none", mark: "none", text: "" };

/** いまの人物で描いてある値。先頭が代わりの値。ここに無い項目（色と眼鏡）は全部選べる */
export const support = ({ person }: State) => {
  // 動物には髪型と服が無い
  if (isAnimal(person)) return { hair: [], build: [], top: [], bottom: [] };
  const spec = DRAWN[person as DrawnPerson];
  return { hair: spec.hairs, build: spec.builds, top: spec.tops, bottom: spec.bottoms };
};

/** 実際に描く値。その人物に無い値は代わりにする（選んだ値は State に残る） */
export const effective = (state: State) => {
  const { facing, recipe, pose, expression, view } = state;
  const allowed = support(state);
  const use = <T extends string>(values: readonly T[], value: string) => ((values as readonly string[]).includes(value) ? (value as T) : (values[0] ?? (value as T)));
  return {
    ...recipe,
    hair: use(allowed.hair, recipe.hair),
    build: use(allowed.build, recipe.build),
    top: use(allowed.top, recipe.top),
    bottom: use(allowed.bottom, recipe.bottom),
    facing,
    pose,
    expression,
    view,
  };
};

/** 人物を切り替えると、その人の色、髪型、服になる。同じ人物を選び直しても変えない */
export const pickPerson = (state: State, person: Person): State => {
  if (person === state.person) return state;
  // 動物は人の色と服の設定を使わないので、そのまま残し、体の色だけを最初の色にする
  if (isAnimal(person)) return { ...state, person, recipe: { ...state.recipe, fur: ANIMALS[person].fur } };
  const { colors, hairs, tops, bottoms } = DRAWN[person as DrawnPerson];
  return { ...state, person, recipe: { ...state.recipe, ...colors, hair: hairs[0], top: tops[0], bottom: bottoms[0] } };
};

/** 知らない値は既定値にする（選択肢を減らしたあとの古いファイルも開けるように） */
export const parseState = (text: string): State => {
  const data = JSON.parse(text);
  if (!data || typeof data.recipe !== "object" || !data.recipe) throw new Error("人物の設定ファイルではありません");
  const pick = <K extends string>(o: Record<K, unknown>, k: unknown, fallback: K) =>
    typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k) ? (k as K) : fallback;
  const recipe = Object.fromEntries(
    (Object.keys(OPTIONS) as (keyof Recipe)[]).map((key) => [key, pick(OPTIONS[key].values as Record<string, unknown>, data.recipe[key], DEFAULT_RECIPE[key])]),
  ) as Recipe;
  const facing = pick(FACINGS, data.facing, DEFAULT_STATE.facing);
  return {
    // 人物の無い古いファイルは、向きから近い人物にする
    person: pick<Person>(PERSONS, data.person, facing === "diagonal" ? "oldMan" : DEFAULT_STATE.person),
    facing,
    recipe,
    pose: pick(POSE_CHOICES, data.pose, DEFAULT_STATE.pose),
    expression: pick(MOODS, data.expression, DEFAULT_STATE.expression),
    view: pick(VIEWS, data.view, DEFAULT_STATE.view),
    flip: data.flip === true,
    item: pick<ItemName>(ITEMS, data.item, DEFAULT_STATE.item),
    mark: pick<MarkName>(MARKS, data.mark, DEFAULT_STATE.mark),
    text: typeof data.text === "string" ? data.text : DEFAULT_STATE.text,
  };
};
