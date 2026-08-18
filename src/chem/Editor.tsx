import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type Line = { t: string; k?: "keyword" | "comment" | "code" };
export type SceneData = {
  id: string;
  file: string;
  section: string;
  title: string;
  lines: Line[];
};

const MONO =
  "'Cascadia Mono','Consolas','D2Coding','Malgun Gothic',monospace";
const SANS = "'Malgun Gothic','Apple SD Gothic Neo',sans-serif";

const COLORS = {
  bg: "#1b1d2b",
  panel: "#20222f",
  gutter: "#5a5f7a",
  text: "#dfe3f5",
  keyword: "#c792ea",
  comment: "#7fb069",
  code: "#7fdbff",
  answerBg: "#ffd166",
  answerFg: "#2a1e00",
  accent: "#ff7ab6",
  activeLine: "rgba(255,255,255,0.05)",
};

type Seg = { text: string; answer: boolean; start: number; end: number };

const parse = (t: string): Seg[] => {
  const segs: Seg[] = [];
  const re = /\[([^\]]+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;
  const push = (text: string, answer: boolean) => {
    if (!text) return;
    segs.push({ text, answer, start: idx, end: idx + text.length });
    idx += text.length;
  };
  while ((m = re.exec(t))) {
    push(t.slice(last, m.index), false);
    push(m[1], true);
    last = m.index + m[0].length;
  }
  push(t.slice(last), false);
  return segs;
};

const CHARS_PER_FRAME = 1.6;

const CodeLine: React.FC<{
  line: Line;
  index: number;
  startFrame: number;
  frame: number;
  isActive: boolean;
}> = ({ line, index, startFrame, frame, isActive }) => {
  const segs = parse(line.t);
  const total = segs.length ? segs[segs.length - 1].end : 0;
  const revealed = Math.max(0, (frame - startFrame) * CHARS_PER_FRAME);
  const started = frame >= startFrame;
  const done = revealed >= total;
  const baseColor =
    line.k === "keyword"
      ? COLORS.keyword
      : line.k === "comment"
        ? COLORS.comment
        : line.k === "code"
          ? COLORS.code
          : COLORS.text;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        minHeight: 100,
        background: isActive && !done ? COLORS.activeLine : "transparent",
        borderLeft: isActive && !done ? `4px solid ${COLORS.accent}` : "4px solid transparent",
        paddingLeft: 26,
        opacity: started ? 1 : 0.18,
      }}
    >
      <div
        style={{
          width: 64,
          color: isActive ? COLORS.accent : COLORS.gutter,
          fontFamily: MONO,
          fontSize: 28,
          textAlign: "right",
          marginRight: 34,
          flexShrink: 0,
        }}
      >
        {index + 1}
      </div>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 36,
          color: baseColor,
          fontStyle: line.k === "comment" ? "italic" : "normal",
          fontWeight: line.k === "keyword" ? 700 : 500,
          whiteSpace: "pre",
          display: "flex",
          alignItems: "center",
          flexWrap: "nowrap",
        }}
      >
        {segs.map((s, i) => {
          if (!s.answer) {
            const n = Math.max(0, Math.min(s.text.length, Math.floor(revealed - s.start)));
            return <span key={i}>{s.text.slice(0, n)}</span>;
          }
          if (revealed < s.start) return null;
          if (revealed < s.end) {
            // still typing: show as underscores placeholder growing
            const n = Math.max(0, Math.min(s.text.length, Math.floor(revealed - s.start)));
            return (
              <span key={i} style={{ color: "#8b90aa" }}>
                {"(" + " ".repeat(n) + ")"}
              </span>
            );
          }
          const appearFrame = startFrame + s.end / CHARS_PER_FRAME;
          const p = interpolate(frame, [appearFrame, appearFrame + 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.back(2.2)),
          });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                background: COLORS.answerBg,
                color: COLORS.answerFg,
                fontWeight: 800,
                borderRadius: 8,
                padding: "2px 12px",
                margin: "0 4px",
                transform: `scale(${0.6 + 0.4 * p})`,
                opacity: p,
                boxShadow: "0 0 18px rgba(255,209,102,.55)",
              }}
            >
              {s.text}
            </span>
          );
        })}
        {isActive && !done && (
          <span
            style={{
              display: "inline-block",
              width: 18,
              height: 40,
              background: COLORS.accent,
              marginLeft: 4,
              opacity: Math.floor(frame / 8) % 2 === 0 ? 1 : 0.2,
            }}
          />
        )}
      </div>
    </div>
  );
};

export const EditorScene: React.FC<{
  scene: SceneData;
  durationInFrames: number;
  index: number;
  total: number;
}> = ({ scene, durationInFrames, index, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // schedule lines across ~62% of the scene
  const typingWindow = durationInFrames * 0.62;
  const n = scene.lines.length;
  const firstStart = fps * 0.9;
  const starts = scene.lines.map((l, i) => {
    return firstStart + (i * (typingWindow - firstStart)) / n;
  });
  const activeIdx = (() => {
    let a = -1;
    starts.forEach((s, i) => {
      if (frame >= s) a = i;
    });
    return a;
  })();

  const titleSlide = interpolate(frame, [0, 16], [-40, 0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const progress = (index + 1) / total;

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        fontFamily: SANS,
        opacity: fadeIn * fadeOut,
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }}
    >
      <Audio src={staticFile(`chem/${scene.id}.mp3`)} />
      {/* window frame */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 50,
          right: 60,
          bottom: 60,
          background: COLORS.panel,
          borderRadius: 18,
          boxShadow: "0 30px 80px rgba(0,0,0,.55)",
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,.06)",
        }}
      >
        {/* tab bar */}
        <div
          style={{
            height: 64,
            background: "#161824",
            display: "flex",
            alignItems: "center",
            padding: "0 22px",
            gap: 10,
            borderBottom: "1px solid rgba(255,255,255,.06)",
          }}
        >
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div
              key={c}
              style={{ width: 16, height: 16, borderRadius: 8, background: c }}
            />
          ))}
          <div
            style={{
              marginLeft: 26,
              padding: "10px 22px",
              background: COLORS.panel,
              borderTop: `3px solid ${COLORS.accent}`,
              color: "#e6e9f7",
              fontFamily: MONO,
              fontSize: 24,
              borderRadius: "6px 6px 0 0",
              alignSelf: "flex-end",
            }}
          >
            {scene.file}
          </div>
          <div
            style={{
              marginLeft: "auto",
              color: "#8b90aa",
              fontFamily: MONO,
              fontSize: 22,
            }}
          >
            chem/{scene.section}
          </div>
        </div>

        {/* title */}
        <div
          style={{
            padding: "26px 44px 6px 44px",
            transform: `translateX(${titleSlide}px)`,
            display: "flex",
            alignItems: "baseline",
            gap: 20,
          }}
        >
          <span
            style={{
              color: COLORS.accent,
              fontFamily: MONO,
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            {"//"} {String(index + 1).padStart(2, "0")}
          </span>
          <span style={{ color: "#ffffff", fontSize: 50, fontWeight: 800 }}>
            {scene.title}
          </span>
        </div>

        {/* code area */}
        <div style={{ padding: "16px 20px 0 20px" }}>
          {scene.lines.map((l, i) => (
            <CodeLine
              key={i}
              line={l}
              index={i}
              startFrame={starts[i]}
              frame={frame}
              isActive={i === activeIdx}
            />
          ))}
        </div>

        {/* status bar */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 44,
            background: "#2b2d44",
            display: "flex",
            alignItems: "center",
            padding: "0 22px",
            gap: 30,
            color: "#c9cde6",
            fontFamily: MONO,
            fontSize: 20,
          }}
        >
          <span style={{ color: COLORS.accent }}>● 통합과학2 · 화학 변화</span>
          <span>{scene.section}</span>
          <span style={{ marginLeft: "auto" }}>
            Ln {Math.max(1, activeIdx + 1)}, Col {Math.floor(frame % 40) + 1}
          </span>
          <span>UTF-8</span>
          <span>{index + 1} / {total}</span>
        </div>
        {/* progress line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 44,
            height: 4,
            width: `${progress * 100}%`,
            background: `linear-gradient(90deg, ${COLORS.code}, ${COLORS.accent})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
