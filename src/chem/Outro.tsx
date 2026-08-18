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

const SANS = "'Malgun Gothic','Apple SD Gothic Neo',sans-serif";

const CARDS = [
  { h: "산화", b: "산소 얻음 · 수소 잃음 · 전자 잃음", c: "#ff8a5b" },
  { h: "환원", b: "산소 잃음 · 수소 얻음 · 전자 얻음", c: "#5b9bff" },
  { h: "산", b: "이온화 → H⁺ · 신맛 · BTB 노랑", c: "#ffcb47" },
  { h: "염기", b: "이온화 → OH⁻ · 쓴맛 · BTB 파랑", c: "#4fd1c5" },
  { h: "중화 반응", b: "산 + 염기 → 물 + 염 · 중화점 온도 최고", c: "#a78bfa" },
  { h: "발열 / 흡열", b: "방출 → 온도↑ · 흡수 → 온도↓", c: "#f472b6" },
];

export const Outro: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const headIn = interpolate(frame, [4, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const closingIn = interpolate(
    frame,
    [durationInFrames - fps * 8, durationInFrames - fps * 6.5],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) },
  );

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(135deg, #fff8ec 0%, #f6efe0 45%, #eaf4ef 100%)",
        fontFamily: SANS,
        opacity: fadeIn * fadeOut,
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("chem/outro.mp3")} />
      {/* soft paper texture circles */}
      {[
        [-200, -150, 700, "#ffd9a8"],
        [1500, 700, 800, "#c9ead9"],
        [1400, -250, 500, "#d9d0ff"],
      ].map(([x, y, s, c], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x as number,
            top: y as number,
            width: s as number,
            height: s as number,
            borderRadius: "50%",
            background: c as string,
            opacity: 0.45,
            filter: "blur(60px)",
          }}
        />
      ))}

      <div
        style={{
          position: "absolute",
          left: 110,
          top: 80,
          opacity: headIn,
          transform: `translateY(${(1 - headIn) * -20}px)`,
        }}
      >
        <div style={{ fontSize: 30, color: "#8a7a5c", letterSpacing: 6, fontWeight: 700 }}>
          SUMMARY · 오늘의 정리
        </div>
        <div style={{ fontSize: 84, color: "#2b2418", fontWeight: 900, marginTop: 6 }}>
          화학 변화, 여섯 줄로 끝.
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          top: 300,
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 30,
        }}
      >
        {CARDS.map((c, i) => {
          const s = fps * 0.9 + i * fps * 0.55;
          const p = interpolate(frame, [s, s + 18], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.back(1.6)),
          });
          return (
            <div
              key={c.h}
              style={{
                background: "#ffffff",
                borderRadius: 26,
                padding: "44px 40px",
                boxShadow: "0 18px 50px rgba(80,60,20,.12)",
                borderTop: `10px solid ${c.c}`,
                opacity: p,
                transform: `translateY(${(1 - p) * 60}px) rotate(${(1 - p) * -3}deg)`,
              }}
            >
              <div style={{ fontSize: 50, fontWeight: 900, color: "#2b2418" }}>{c.h}</div>
              <div style={{ fontSize: 31, color: "#5c5344", marginTop: 14, lineHeight: 1.45 }}>
                {c.b}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          bottom: 90,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          opacity: closingIn,
          transform: `translateY(${(1 - closingIn) * 20}px)`,
        }}
      >
        <div style={{ fontSize: 40, color: "#2b2418", fontWeight: 700 }}>
          ✍ 괄호 속 답을 스스로 채워 보세요 · 수고했습니다
        </div>
        <div style={{ fontSize: 26, color: "#8a7a5c" }}>
          통합과학 2 · Ⅲ. 변화와 다양성 · 화학 변화 (교사용 정리 기반)
        </div>
      </div>
    </AbsoluteFill>
  );
};
