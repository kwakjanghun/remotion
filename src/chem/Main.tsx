import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import scenesJson from "../../chem/scenes.json";
import durations from "../../chem/durations.json";
import { Intro } from "./Intro";
import { EditorScene, SceneData } from "./Editor";
import { Outro } from "./Outro";

export const FPS = 30;
const PAD_INTRO = 1.0;
const PAD_SCENE = 1.3;
const PAD_OUTRO = 1.5;

const dur = durations as Record<string, number>;
const scenes = scenesJson.scenes as SceneData[];

export const plan = (() => {
  const items: { id: string; from: number; frames: number }[] = [];
  let cursor = 0;
  const push = (id: string, sec: number) => {
    const frames = Math.ceil(sec * FPS);
    items.push({ id, from: cursor, frames });
    cursor += frames;
  };
  push("intro", dur.intro + PAD_INTRO);
  scenes.forEach((s) => push(s.id, dur[s.id] + PAD_SCENE));
  push("outro", dur.outro + PAD_OUTRO);
  return { items, total: cursor };
})();

export const TOTAL_FRAMES = plan.total;

export const ChemVideo: React.FC = () => {
  const byId = Object.fromEntries(plan.items.map((i) => [i.id, i]));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={byId.intro.from} durationInFrames={byId.intro.frames}>
        <Intro durationInFrames={byId.intro.frames} />
      </Sequence>
      {scenes.map((s, i) => (
        <Sequence
          key={s.id}
          from={byId[s.id].from}
          durationInFrames={byId[s.id].frames}
        >
          <EditorScene
            scene={s}
            durationInFrames={byId[s.id].frames}
            index={i}
            total={scenes.length}
          />
        </Sequence>
      ))}
      <Sequence from={byId.outro.from} durationInFrames={byId.outro.frames}>
        <Outro durationInFrames={byId.outro.frames} />
      </Sequence>
    </AbsoluteFill>
  );
};
