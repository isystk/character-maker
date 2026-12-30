/** 見本シートだけの入口。動画の素材（public）を読まずに描ける */
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ComfortMotion, ComfortScene, SCENE_HEIGHT, SCENE_WIDTH } from "./scene/ComfortScene";
import { TalkScene, TALK_FPS, TALK_FRAMES, TALK_HEIGHT, TALK_WIDTH } from "./scene/TalkScene";
import { AnimalSheet } from "./v2/AnimalSheet";
import { Motion, MOTION_HEIGHT, MOTION_WIDTH, Sheet, SHEET_HEIGHT, SHEET_WIDTH, Variants, VARIANTS_HEIGHT, VARIANTS_WIDTH, WomanVariants, BoyVariants, GirlVariants, OldManVariants, OldWomanVariants, PosesFront, PosesDiagonal } from "./v2/Sheet";

registerRoot(() => (
  <>
    <Composition id="AnimalSheet" component={AnimalSheet} durationInFrames={1} fps={30} width={1760} height={2640} />
    <Composition id="TalkScene" component={TalkScene} durationInFrames={TALK_FRAMES} fps={TALK_FPS} width={TALK_WIDTH} height={TALK_HEIGHT} />
    <Composition id="ComfortScene" component={ComfortScene} durationInFrames={1} fps={30} width={SCENE_WIDTH} height={SCENE_HEIGHT} />
    <Composition id="ComfortMotion" component={ComfortMotion} durationInFrames={150} fps={30} width={SCENE_WIDTH} height={SCENE_HEIGHT} />
    <Composition id="CharacterV2" component={Sheet} durationInFrames={1} fps={30} width={SHEET_WIDTH} height={SHEET_HEIGHT} />
    <Composition id="CharacterMotion" component={Motion} durationInFrames={150} fps={30} width={MOTION_WIDTH} height={MOTION_HEIGHT} />
    <Composition id="CharacterVariants" component={Variants} durationInFrames={1} fps={30} width={VARIANTS_WIDTH} height={VARIANTS_HEIGHT} />
    <Composition id="CharacterWomanVariants" component={WomanVariants} durationInFrames={1} fps={30} width={VARIANTS_WIDTH} height={2010} />
    <Composition id="CharacterBoyVariants" component={BoyVariants} durationInFrames={1} fps={30} width={VARIANTS_WIDTH} height={2010} />
    <Composition id="CharacterGirlVariants" component={GirlVariants} durationInFrames={1} fps={30} width={VARIANTS_WIDTH} height={2010} />
    <Composition id="CharacterOldManVariants" component={OldManVariants} durationInFrames={1} fps={30} width={VARIANTS_WIDTH} height={VARIANTS_HEIGHT} />
    <Composition id="CharacterOldWomanVariants" component={OldWomanVariants} durationInFrames={1} fps={30} width={VARIANTS_WIDTH} height={2010} />
    <Composition id="CharacterPosesFront" component={PosesFront} durationInFrames={1} fps={30} width={1760} height={1980} />
    <Composition id="CharacterPosesDiagonal" component={PosesDiagonal} durationInFrames={1} fps={30} width={1760} height={1980} />
  </>
));
