import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { projectFile } from "./lib/edl";

export type CaptionV4 = {
  start: number;
  end: number;
  text: string;
  mood?: "normal" | "funny" | "intense";
};

export type StickerHit = {
  text: string;
  at: number;       // seconds from clip start
  dur?: number;     // seconds visible (default 0.95s)
  x: number;        // center % (outer safe zone: 24/26 left or 72/74 right)
  y: number;        // center % (V6 clear-zone: 29 upper band or 71 lower band — NEVER 34..68!)
  rot?: number;     // degrees (-10..10)
  color?: string;   // sticker fill accent
  size?: number;    // px (default 76)
};

export type TrainCallout = {
  text: string;
  at: number;       // seconds from clip start
  dur?: number;     // seconds total crossing left->right (default 1.85s)
  yPct?: number;    // vertical band % (V6 clear-zone default 29 — NEVER 34..68!)
  color?: string;
};

export type HahaPop = {
  at: number;
  dur?: number;
  label?: string;   // e.g. "HAHA!", "LMAO!", "💀", "😂"
};

export type ShortV4Clip = {
  id: string;
  file: string;
  dur: number;
  label: string;
  kills?: number;
  reaction?: string;
  focusX?: number;
  captions: CaptionV4[];
  stickers?: StickerHit[];
  trains?: TrainCallout[];
  hahas?: HahaPop[];
  impacts?: number[]; // timestamps (s) for spark burst + subtle punch shake
};

export type ShortV4Props = {
  title: string;
  game: "cs2" | "gta6";
  audioFile: string;
  ctaText: string;
  clips: ShortV4Clip[];
};

const FONT = '"Impact", "Arial Black", "Inter", "Segoe UI", system-ui, sans-serif';
const UI_FONT = '"Inter", "Segoe UI", "Roboto", system-ui, sans-serif';

// Tight verified webcam crop (zero stray HUD text, crisp head & shoulders!)
const CAM_X = 96;
const CAM_Y = 720;
const CAM_SZ = 330;

// =========================================================================
// SPARK BURST & IMPACT FLASH (TRANSITIONS + BIG KILLS/BLASTS)
// =========================================================================
const SparkBurst: React.FC<{ startFrame: number; color: string; count?: number; intensity?: number; cx?: number; cy?: number }> = ({
  startFrame,
  color,
  count = 22,
  intensity = 1,
  cx = 50,
  cy = 50,
}) => {
  const frame = useCurrentFrame();
  const sparks = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        ang: (i / count) * Math.PI * 2 + (i % 3) * 0.14,
        dist: 240 + (i % 5) * 145,
        len: 28 + (i % 4) * 20,
        thick: 3.5 + (i % 3) * 1.8,
        col: i % 3 === 0 ? "#FFFFFF" : i % 3 === 1 ? color : "#FDE047",
      })),
    [count, color],
  );
  const rel = frame - startFrame;
  const maxF = 24;
  if (rel < 0 || rel > maxF) return null;
  const p = rel / maxF;

  const flashOp = Math.max(0, (1 - p * 2.6) * 0.52 * intensity);
  const ringR = 40 + p * 560 * intensity;
  const ringOp = Math.max(0, (1 - p) * 0.85 * intensity);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 34, overflow: "hidden" }}>
      {/* Radial screen impact flash */}
      {flashOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at ${cx}% ${cy}%, #FFFFFF 0%, ${color} 42%, transparent 78%)`,
            opacity: flashOp,
            mixBlendMode: "screen",
          }}
        />
      )}
      {/* Shockwave ring */}
      <div
        style={{
          position: "absolute",
          left: `${cx}%`,
          top: `${cy}%`,
          width: ringR,
          height: ringR,
          transform: "translate(-50%, -50%)",
          borderRadius: 9999,
          border: `6px solid ${color}`,
          opacity: ringOp,
          boxShadow: `0 0 28px ${color}`,
        }}
      />
      {/* Flying spark streaks */}
      {sparks.map((s, i) => {
        const travel = (1 - Math.pow(1 - p, 2.4)) * s.dist * intensity;
        const x = Math.cos(s.ang) * travel;
        const y = Math.sin(s.ang) * travel;
        const deg = (s.ang * 180) / Math.PI;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${cx}%`,
              top: `${cy}%`,
              width: s.len * (1 - p * 0.45),
              height: s.thick,
              background: `linear-gradient(90deg, transparent, ${s.col})`,
              borderRadius: 4,
              opacity: Math.max(0, (1 - p) * 0.98),
              transform: `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${deg}deg)`,
              boxShadow: `0 0 12px ${s.col}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Angled electric wipe sweeping cleanly across screen at clip cuts
const SpeedWipeTransition: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  if (frame > 18) return null;
  const x = interpolate(frame, [0, 18], [-125, 135], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const op = interpolate(frame, [0, 4, 18], [0.92, 0.95, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 35, overflow: "hidden", opacity: op }}>
      <div
        style={{
          position: "absolute",
          top: "-15%",
          bottom: "-15%",
          left: `${x}%`,
          width: 240,
          transform: "skewX(-22deg)",
          background: `linear-gradient(90deg, transparent 0%, ${color} 45%, #FFFFFF 55%, ${color} 70%, transparent 100%)`,
          boxShadow: `0 0 48px ${color}`,
        }}
      />
    </AbsoluteFill>
  );
};

// =========================================================================
// "STICKER-SLAM" KINETIC SINGLE WORD — AAA DIE-CUT GLOSSY STICKER!
// Diagonal gradient, top glossy sheen, thick comic offset shadow & corner sparkles!
// =========================================================================
const StickerSlam: React.FC<{ hit: StickerHit; accent: string }> = ({ hit, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startF = Math.round(hit.at * fps);
  const durF = Math.round((hit.dur ?? 0.92) * fps);
  const rel = frame - startF;
  if (rel < 0 || rel > durF) return null;

  // Hard slap-on-wall anticipation + spring overshoot bounce!
  const slap = spring({ frame: rel, fps, config: { damping: 9, stiffness: 360, mass: 0.65 } });
  const scale = rel < 2 ? interpolate(rel, [0, 2], [2.3, 0.92]) : interpolate(slap, [0, 1], [0.9, 1.0]);
  const exitOp = interpolate(rel, [durF - 7, durF], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitScale = interpolate(rel, [durF - 7, durF], [1, 0.72], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bg = hit.color || accent;
  const isLight = bg === "#FDE047" || bg === "#FFFFFF" || bg === "#4ADE80" || bg === "#38BDF8";
  const fg = isLight ? "#050B16" : "#FFFFFF";
  const gradEnd = bg === "#FDE047" ? "#F59E0B" : bg === "#38BDF8" ? "#0EA5E9" : bg === "#F43F5E" ? "#BE123C" : bg === "#4ADE80" ? "#16A34A" : "#E2E8F0";
  const ringP = Math.min(1, rel / 12);

  return (
    <div
      style={{
        position: "absolute",
        left: `${hit.x}%`,
        top: `${hit.y}%`,
        transform: `translate(-50%, -50%) rotate(${hit.rot ?? -5}deg) scale(${scale * exitScale})`,
        opacity: exitOp,
        zIndex: 31,
        pointerEvents: "none",
      }}
    >
      {/* Expanding slap impact ring */}
      {rel < 14 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 86 + ringP * 210,
            height: 86 + ringP * 135,
            transform: "translate(-50%, -50%)",
            borderRadius: 24,
            border: `5px solid ${bg}`,
            opacity: (1 - ringP) * 0.85,
          }}
        />
      )}
      {/* 4 Crisp Corner Pop Sparkles on Sticker Impact */}
      {rel < 15 &&
        [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([sx, sy], k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              left: `calc(50% + ${sx * (54 + ringP * 44)}%)`,
              top: `calc(50% + ${sy * (48 + ringP * 42)}%)`,
              width: 12 * (1 - ringP * 0.5),
              height: 12 * (1 - ringP * 0.5),
              borderRadius: "50%",
              background: "#FFFFFF",
              boxShadow: `0 0 12px 3px ${bg}`,
              opacity: (1 - ringP) * 0.95,
              transform: "translate(-50%, -50%)",
            }}
          />
        ))}
      <div
        style={{
          position: "relative",
          fontFamily: FONT,
          fontSize: hit.size ?? 80,
          fontWeight: 900,
          fontStyle: "italic",
          letterSpacing: 1.5,
          color: fg,
          background: `linear-gradient(155deg, ${bg} 0%, ${gradEnd} 100%)`,
          padding: "11px 30px",
          borderRadius: 20,
          border: "6px solid #FFFFFF",
          boxShadow: `0 9px 0px #050B16, 0 18px 40px rgba(0,0,0,0.72), 0 0 28px ${bg}99`,
          whiteSpace: "nowrap",
          textTransform: "uppercase",
          overflow: "hidden",
        }}
      >
        {/* Top glossy die-cut sheen strip */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: "44%",
            background: "linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 100%)",
            pointerEvents: "none",
          }}
        />
        <span style={{ position: "relative", zIndex: 1 }}>{hit.text}</span>
      </div>
    </div>
  );
};

// =========================================================================
// "TRAIN BANNER" — AAA Express Left -> Right Callout!
// Snaps straight into center in 0.16s ON the exact spoken syllable (ZERO early lead!)
// =========================================================================
const TrainBanner: React.FC<{ train: TrainCallout; accent: string }> = ({ train, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startF = Math.round(train.at * fps);
  const durF = Math.round((train.dur ?? 1.75) * fps);
  const rel = frame - startF;
  if (rel < 0 || rel > durF) return null;

  const p = rel / durF;
  // Snappy 0.16s whip-in so text hits dead-center ON the exact spoken word!
  let xPct: number;
  if (p < 0.13) {
    xPct = interpolate(p, [0, 0.13], [-125, -3], { easing: Easing.out(Easing.cubic) });
  } else if (p < 0.78) {
    xPct = interpolate(p, [0.13, 0.78], [-3, 6]);
  } else {
    xPct = interpolate(p, [0.78, 1.0], [6, 140], { easing: Easing.in(Easing.cubic) });
  }
  const col = train.color || accent;
  const bandOp = interpolate(p, [0, 0.06, 0.9, 1], [0, 1, 1, 0]);
  const squash = p < 0.15 ? 1 + (0.15 - p) * 0.4 : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: `${train.yPct ?? 29}%`,
        transform: "translateY(-50%)",
        zIndex: 32,
        pointerEvents: "none",
      }}
    >
      {/* Dynamic slanted express speed-track */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          height: 122,
          transform: "translateY(-50%) skewY(-1.5deg)",
          background: `linear-gradient(90deg, transparent, ${col}55 18%, rgba(4,10,24,0.88) 50%, ${col}55 82%, transparent)`,
          borderTop: `4px solid ${col}`,
          borderBottom: `4px solid ${col}`,
          boxShadow: `0 0 32px ${col}66`,
          opacity: bandOp,
        }}
      />
      {/* Motion echo ghost trail behind the moving train text */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          textAlign: "center",
          transform: `translateX(${xPct - 7}%) skewX(-12deg)`,
          fontFamily: FONT,
          fontSize: 98,
          fontWeight: 900,
          fontStyle: "italic",
          letterSpacing: 3,
          color: col,
          opacity: bandOp * 0.34,
          whiteSpace: "nowrap",
          textTransform: "uppercase",
          filter: "blur(3px)",
        }}
      >
        {train.text}
      </div>
      {/* Hero crisp metallic gradient text */}
      <div
        style={{
          position: "relative",
          textAlign: "center",
          transform: `translateX(${xPct}%) skewX(-10deg) scaleX(${squash})`,
          fontFamily: FONT,
          fontSize: 98,
          fontWeight: 900,
          fontStyle: "italic",
          letterSpacing: 3,
          color: "#FFFFFF",
          WebkitTextStroke: "5px #050B16",
          textShadow: `0 0 30px ${col}, 9px 9px 0px ${col}, 13px 13px 0px rgba(5,11,22,0.85)`,
          whiteSpace: "nowrap",
          textTransform: "uppercase",
        }}
      >
        {train.text}
      </div>
    </div>
  );
};

// =========================================================================
// "HAHA!" COMEDY POP BURST (funny Hindi banter / dispatch jokes!)
// =========================================================================
const HahaBurst: React.FC<{ pop: HahaPop }> = ({ pop }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startF = Math.round(pop.at * fps);
  const durF = Math.round((pop.dur ?? 1.4) * fps);
  const rel = frame - startF;
  if (rel < 0 || rel > durF) return null;

  const p = rel / durF;
  const items = [
    { x: 16, y: 17, r: -14, txt: pop.label || "HAHA!", sz: 48 },
    { x: 84, y: 16, r: 12, txt: "😂", sz: 64 },
    { x: 15, y: 71, r: 10, txt: "💀", sz: 58 },
    { x: 84, y: 72, r: -10, txt: "HAHA!", sz: 42 },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 30 }}>
      {items.map((it, i) => {
        const s = spring({ frame: Math.max(0, rel - i * 3), fps, config: { damping: 9, stiffness: 260 } });
        const floatY = -p * 36 - (i % 2) * 18;
        const op = interpolate(rel, [0, 6, durF - 10, durF], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${it.x}%`,
              top: `${it.y}%`,
              transform: `translate(-50%, -50%) translateY(${floatY}px) rotate(${it.r + Math.sin(rel * 0.45 + i) * 6}deg) scale(${s})`,
              opacity: op,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: it.sz,
              color: "#FDE047",
              WebkitTextStroke: it.txt.includes("H") ? "3px #050B16" : "0px",
              textShadow: "0 8px 20px rgba(0,0,0,0.65)",
              whiteSpace: "nowrap",
            }}
          >
            {it.txt}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// Top-center circular facecam overlay (consistent YOUR_CHANNEL signature layout!)
const TopCircleFacecam: React.FC<{
  src: string;
  startFromFrames: number;
  accent: string;
  reaction?: string;
  clipDurFrames: number;
}> = ({ src, startFromFrames, accent, reaction, clipDurFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = 290;
  const scale = d / CAM_SZ;
  const pop = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 10, stiffness: 220 } });
  const reactVis = reaction && frame >= 8 && frame <= Math.min(clipDurFrames - 10, 120);

  return (
    <div
      style={{
        position: "absolute",
        top: 62,
        left: "50%",
        width: d,
        height: d,
        transform: "translateX(-50%)",
        zIndex: 24,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -6,
          borderRadius: 9999,
          border: `5px solid ${accent}`,
          boxShadow: `0 10px 36px rgba(0,0,0,0.65), 0 0 28px ${accent}AA`,
          overflow: "hidden",
          background: "#0B1120",
        }}
      >
        <OffthreadVideo
          src={src}
          muted
          startFrom={startFromFrames}
          style={{
            position: "absolute",
            width: 1920 * scale,
            height: 1080 * scale,
            left: -CAM_X * scale,
            top: -CAM_Y * scale,
            maxWidth: "none",
          }}
        />
      </div>

      {reactVis && (
        <div
          style={{
            position: "absolute",
            bottom: -8,
            left: -22,
            transform: `scale(${pop}) rotate(-7deg)`,
            transformOrigin: "80% 50%",
            background: "#FFFFFF",
            color: "#0F172A",
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 34,
            letterSpacing: 0.5,
            padding: "8px 18px",
            borderRadius: 24,
            border: `4px solid ${accent}`,
            boxShadow: "0 10px 26px rgba(0,0,0,0.5)",
            whiteSpace: "nowrap",
          }}
        >
          {reaction}
        </div>
      )}
    </div>
  );
};

// EXACT-SYNC Upgraded Safe-Area Captions (ZERO early -0.06s pop, frosted glass + comic gradient!)
const BigCaptionV4: React.FC<{ lines: CaptionV4[]; accent: string }> = ({ lines, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // Exact speech start (zero premature firing!)
  const active = lines.find((l) => t >= l.start && t <= l.end + 0.12);
  if (!active || !active.text.trim()) return null;

  const relF = Math.max(0, Math.round((t - active.start) * fps));
  const pop = spring({ frame: relF, fps, config: { damping: 11, stiffness: 320 } });
  const mood = active.mood || "normal";
  const fg = mood === "funny" ? "#050B16" : "#FFFFFF";
  const bg =
    mood === "funny"
      ? "linear-gradient(155deg, #FEF08A 0%, #F59E0B 100%)"
      : mood === "intense"
        ? `linear-gradient(155deg, ${accent} 0%, ${accent === "#38BDF8" ? "#0284C7" : "#BE123C"} 100%)`
        : "rgba(5, 10, 22, 0.88)";
  const bd = mood === "funny" || mood === "intense" ? "#FFFFFF" : `${accent}CC`;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 392,
        left: 40,
        right: 102,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 27,
      }}
    >
      <div
        style={{
          position: "relative",
          transform: `scale(${0.86 + 0.14 * pop})`,
          fontFamily: UI_FONT,
          fontWeight: 900,
          fontStyle: "italic",
          fontSize: 50,
          letterSpacing: -0.3,
          lineHeight: 1.14,
          color: fg,
          background: bg,
          border: `4px solid ${bd}`,
          padding: "14px 28px",
          borderRadius: 20,
          textAlign: "center",
          textShadow: mood === "funny" ? "none" : "0 4px 12px rgba(0,0,0,0.85)",
          boxShadow:
            mood === "normal"
              ? `0 10px 28px rgba(0,0,0,0.65), inset 0 -5px 0 ${accent}`
              : `0 7px 0px #050B16, 0 14px 34px rgba(0,0,0,0.62)`,
          maxWidth: 900,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

// Closing 1.5s hype CTA ONLY after final payoff finishes
const ShortClosingCTAV4: React.FC<{ text: string; accent: string; durF: number }> = ({ text, accent, durF }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 10, stiffness: 220 } });
  const fade = interpolate(frame, [durF - 8, durF], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, rgba(4,8,18,0.86) 0%, rgba(8,14,28,0.95) 100%)",
        alignItems: "center",
        justifyContent: "center",
        opacity: fade,
        zIndex: 40,
      }}
    >
      <SparkBurst startFrame={0} color={accent} count={24} intensity={1.1} />
      <div style={{ transform: `scale(${0.8 + 0.2 * s}) rotate(-2deg)`, textAlign: "center", padding: "0 70px" }}>
        <div
          style={{
            display: "inline-block",
            padding: "8px 24px",
            borderRadius: 999,
            background: accent,
            color: "#050B16",
            fontFamily: FONT,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 3,
            marginBottom: 24,
            border: "4px solid #FFFFFF",
          }}
        >
          YOUR_CHANNEL
        </div>
        <div
          style={{
            fontFamily: FONT,
            color: "#FFFFFF",
            fontSize: 66,
            fontWeight: 900,
            fontStyle: "italic",
            lineHeight: 1.12,
            WebkitTextStroke: "3px #050B16",
            textShadow: `0 0 38px ${accent}`,
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Individual animated Short V4 clip with spark wipes, sticker-slams, train banner & haha pops!
const ShortV4ClipView: React.FC<{
  clip: ShortV4Clip;
  game: "cs2" | "gta6";
  accent: string;
  cumKills: number;
  totalKills: number;
  isFirst: boolean;
}> = ({ clip, game, accent, cumKills, totalKills, isFirst }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durF = Math.round(clip.dur * fps);
  const src = projectFile("your_project", `work/master_v3/clips/${clip.file}`);

  // Micro hit-shake strictly on impact moments (kills, blasts, sticker slams!)
  let shakeX = 0;
  let shakeY = 0;
  let punchZoom = interpolate(frame, [0, 10], [1.06, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  for (const imp of clip.impacts || []) {
    const rel = frame - Math.round(imp * fps);
    if (rel >= 0 && rel < 12) {
      const k = 1 - rel / 12;
      shakeX += Math.sin(rel * 2.8) * 14 * k;
      shakeY += Math.cos(rel * 3.4) * 10 * k;
      punchZoom += 0.045 * k;
    }
  }

  // SEAMLESS WIDER CENTER FRAMING (shows FULL CS2 gun & gloves AND FULL GTA 6 character — ZERO black bars!)
  const fgH = 1320; // +46% wider horizontal FOV than height=1920!
  const fgScale = fgH / 1080;
  const fgW = 1920 * fgScale;
  const focusX = clip.focusX ?? (game === "cs2" ? 56 : 41);
  const fgLeft = -((fgW - 1080) * (focusX / 100));

  const bgScale = 1920 / 1080;
  const bgW = 1920 * bgScale;
  const bgLeft = -((bgW - 1080) * 0.5);

  return (
    <AbsoluteFill style={{ background: "#050914", overflow: "hidden" }}>
      {/* Soft edge-matched ambient full-screen gameplay fill (top behind circle-cam, bottom behind YT UI — zero black bars!) */}
      <OffthreadVideo
        src={src}
        muted
        style={{
          position: "absolute",
          width: bgW,
          height: 1920,
          left: bgLeft,
          top: 0,
          maxWidth: "none",
          filter: "blur(26px) brightness(0.46) saturate(1.18)",
          transform: "scale(1.06)",
        }}
      />

      {/* SHARP CENTERED GAMEPLAY WINDOW with soft feathered top/bottom edges (FULL gun & FULL character visible!) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 295,
          height: fgH,
          overflow: "hidden",
          transform: `scale(${punchZoom}) translate(${shakeX}px, ${shakeY}px)`,
          maskImage: "linear-gradient(to bottom, transparent 0%, black 6%, black 94%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 6%, black 94%, transparent 100%)",
        }}
      >
        <OffthreadVideo
          src={src}
          muted
          style={{
            position: "absolute",
            width: fgW,
            height: fgH,
            left: fgLeft,
            top: 0,
            maxWidth: "none",
          }}
        />
      </div>

      {/* Crisp contrast scrims */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,8,18,0.48) 0%, rgba(4,8,18,0) 24%, rgba(4,8,18,0) 62%, rgba(4,8,18,0.52) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Spark-burst & angled speed-wipe transition on every cut! */}
      {!isFirst && (
        <>
          <SpeedWipeTransition color={accent} />
          <SparkBurst startFrame={0} color={accent} count={20} intensity={0.95} />
        </>
      )}

      {/* Extra spark bursts synced directly to big kills & explosions! */}
      {(clip.impacts || []).map((imp, idx) => (
        <SparkBurst
          key={idx}
          startFrame={Math.round(imp * fps)}
          color={game === "gta6" && clip.id === "g01_explosion" ? "#FB923C" : accent}
          count={26}
          intensity={1.15}
        />
      ))}

      {/* Top-center circular facecam */}
      <TopCircleFacecam
        src={src}
        startFromFrames={0}
        accent={accent}
        reaction={clip.reaction}
        clipDurFrames={durF}
      />

      {/* Minimal safe-area label pill below reaction bubble */}
      <div
        style={{
          position: "absolute",
          top: 404,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: 10,
          alignItems: "center",
          fontFamily: UI_FONT,
          zIndex: 23,
        }}
      >
        <span
          style={{
            background: "rgba(6,12,24,0.85)",
            border: `2px solid ${accent}`,
            color: "#FFFFFF",
            fontWeight: 900,
            fontSize: 22,
            letterSpacing: 1.5,
            padding: "5px 14px",
            borderRadius: 999,
          }}
        >
          {clip.label}
        </span>
        {game === "cs2" && totalKills > 0 && (
          <span
            style={{
              background: accent,
              color: "#04101C",
              fontWeight: 900,
              fontSize: 22,
              padding: "5px 14px",
              borderRadius: 999,
            }}
          >
            {`KILLS ${cumKills}/${totalKills}`}
          </span>
        )}
      </div>

      {/* Subtle watermark */}
      <div
        style={{
          position: "absolute",
          top: 34,
          left: 34,
          fontFamily: UI_FONT,
          fontWeight: 900,
          fontSize: 19,
          letterSpacing: 2,
          color: "rgba(255,255,255,0.75)",
          textShadow: "0 2px 8px rgba(0,0,0,0.8)",
          zIndex: 23,
        }}
      >
        YOUR_CHANNEL
      </div>

      {/* Comedy HAHA pop bursts */}
      {(clip.hahas || []).map((pop, i) => (
        <HahaBurst key={i} pop={pop} />
      ))}

      {/* Single-word Sticker-Slam kinetic overlays across screen! */}
      {(clip.stickers || []).map((hit, i) => (
        <StickerSlam key={i} hit={hit} accent={accent} />
      ))}

      {/* Giant Left -> Right EXPRESS TRAIN voice callout banner! */}
      {(clip.trains || []).map((tr, i) => (
        <TrainBanner key={i} train={tr} accent={accent} />
      ))}

      {/* Bigger hard-hitting safe-area captions */}
      <BigCaptionV4 lines={clip.captions} accent={accent} />
    </AbsoluteFill>
  );
};

export const GamingShortV6: React.FC<ShortV4Props> = ({ game, audioFile, ctaText, clips }) => {
  const { fps } = useVideoConfig();
  const accent = game === "cs2" ? "#38BDF8" : "#F43F5E";
  const totalKills = clips.reduce((s, c) => s + (c.kills || 0), 0);
  const ctaDurF = Math.round(1.5 * fps);

  let cursor = 0;
  let runningKills = 0;

  return (
    <AbsoluteFill style={{ background: "#050914" }}>
      <Audio src={projectFile("your_project", `work/master_v4/audio/${audioFile}`)} />
      {clips.map((clip, i) => {
        const from = cursor;
        const durF = Math.round(clip.dur * fps);
        runningKills += clip.kills || 0;
        const ck = runningKills;
        cursor += durF;
        return (
          <Sequence key={clip.id} from={from} durationInFrames={durF}>
            <ShortV4ClipView
              clip={clip}
              game={game}
              accent={accent}
              cumKills={ck}
              totalKills={totalKills}
              isFirst={i === 0}
            />
          </Sequence>
        );
      })}
      <Sequence from={cursor} durationInFrames={ctaDurF}>
        <ShortClosingCTAV4 text={ctaText} accent={accent} durF={ctaDurF} />
      </Sequence>
    </AbsoluteFill>
  );
};
