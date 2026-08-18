import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

const FONT = "'Malgun Gothic','Apple SD Gothic Neo',sans-serif";

type Star = { a: number; r0: number; speed: number; size: number; hue: number };

const useStars = (n: number): Star[] =>
  useMemo(
    () =>
      Array.from({ length: n }, (_, i) => ({
        a: random(`a${i}`) * Math.PI * 2,
        r0: random(`r${i}`),
        speed: 0.35 + random(`s${i}`) * 1.1,
        size: 1 + random(`z${i}`) * 2.6,
        hue: 190 + random(`h${i}`) * 90,
      })),
    [n],
  );

export const Intro: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const stars = useStars(420);
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.hypot(cx, cy) + 60;

  // warp intensity: fast at start, settles
  const warp = interpolate(frame, [0, fps * 2.2, fps * 4], [3.2, 1.2, 0.55], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const titleIn = interpolate(frame, [fps * 1.4, fps * 2.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });
  const subIn = interpolate(frame, [fps * 2.6, fps * 3.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const chipsIn = interpolate(frame, [fps * 3.8, fps * 5.2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 14, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const glow = 0.6 + 0.4 * Math.sin(frame / 9);

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 55%, #142046 0%, #070b1c 55%, #02030a 100%)",
        overflow: "hidden",
        fontFamily: FONT,
        opacity: fadeOut,
      }}
    >
      <Audio src={staticFile("chem/intro.mp3")} />
      {/* nebula haze */}
      <div
        style={{
          position: "absolute",
          left: cx - 700,
          top: cy - 400,
          width: 1400,
          height: 800,
          background:
            "radial-gradient(ellipse, rgba(120,90,255,0.22) 0%, rgba(40,200,255,0.10) 40%, transparent 70%)",
          filter: "blur(30px)",
          transform: `rotate(${frame * 0.15}deg)`,
        }}
      />
      {/* stars */}
      {stars.map((s, i) => {
        const t = ((s.r0 + (frame * s.speed * warp) / 240) % 1 + 1) % 1;
        const r = t * t * maxR;
        const x = cx + Math.cos(s.a) * r;
        const y = cy + Math.sin(s.a) * r;
        const len = 2 + t * 26 * warp;
        const op = Math.min(1, t * 2.2) * (0.5 + 0.5 * s.size / 3.6);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: len,
              height: s.size,
              borderRadius: s.size,
              background: `hsl(${s.hue} 90% ${70 + t * 25}%)`,
              opacity: op,
              transform: `translate(-100%,-50%) rotate(${(s.a * 180) / Math.PI}deg)`,
              boxShadow: `0 0 ${4 + s.size * 2}px hsl(${s.hue} 100% 80% / .8)`,
            }}
          />
        );
      })}

      {/* title block */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <div
          style={{
            color: "#9fd6ff",
            fontSize: 34,
            letterSpacing: 8,
            fontWeight: 700,
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 30}px)`,
            textShadow: "0 0 18px rgba(120,200,255,.8)",
          }}
        >
          통합과학 2 · Ⅲ. 변화와 다양성
        </div>
        <div
          style={{
            color: "#ffffff",
            fontSize: 150,
            fontWeight: 900,
            letterSpacing: 6,
            lineHeight: 1,
            opacity: titleIn,
            transform: `scale(${0.6 + 0.4 * titleIn})`,
            textShadow: `0 0 ${30 * glow}px rgba(140,220,255,.9), 0 0 ${80 * glow}px rgba(120,120,255,.6)`,
          }}
        >
          화학 변화
        </div>
        <div
          style={{
            marginTop: 8,
            color: "#e8eefc",
            fontSize: 38,
            fontWeight: 500,
            opacity: subIn,
            transform: `translateY(${(1 - subIn) * 20}px)`,
          }}
        >
          산화 환원 · 산과 염기 · 중화 반응 · 에너지의 출입
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 30 }}>
          {["교사용 정리 자료", "핵심 개념 15장면", "빈칸 정답 하이라이트"].map(
            (c, i) => {
              const p = interpolate(chipsIn, [i * 0.3, i * 0.3 + 0.4], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.back(2)),
              });
              return (
                <div
                  key={c}
                  style={{
                    padding: "10px 24px",
                    borderRadius: 999,
                    border: "1px solid rgba(160,220,255,.6)",
                    background: "rgba(20,40,90,.55)",
                    color: "#cfe8ff",
                    fontSize: 24,
                    opacity: p,
                    transform: `scale(${p})`,
                    backdropFilter: "blur(4px)",
                  }}
                >
                  {c}
                </div>
              );
            },
          )}
        </div>
      </div>
      {/* vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.65) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
