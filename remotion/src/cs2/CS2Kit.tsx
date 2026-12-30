import React from "react";
import { OffthreadVideo, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { projectFile } from "../lib/edl";
import { ACCENT, theme } from "../motion/theme";

export type CS2V2Word = { w: string; start: number; end: number };
export type CS2V2Clip = {
  id: string;
  map: string;
  label: string;
  badge: string;
  dur: number;
  kills: number;
  quick?: boolean;
  lang?: string;
  mp4: string;
  words: CS2V2Word[];
};

const ORANGE = "#E07A52";
const ORANGE_DARK = "#B55331";
const ORANGE_LIGHT = "#F29D74";
const BLUE = ACCENT;

// --- Cute Orange MascotBot (from saved V3 faceless pattern) ---
export const MiniMascotBot: React.FC<{ size?: number; mood?: "happy" | "hype" | "shock" }> = ({
  size = 64,
  mood = "happy",
}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 7) * 2.5;
  return (
    <svg
      width={size}
      height={size * 0.86}
      viewBox="0 0 180 155"
      style={{
        overflow: "visible",
        filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.55))",
        transform: `translateY(${bob}px)`,
      }}
    >
      <rect x="34" y="122" width="22" height="24" rx="7" fill={ORANGE_DARK} />
      <rect x="66" y="122" width="22" height="24" rx="7" fill={ORANGE_DARK} />
      <rect x="98" y="122" width="22" height="24" rx="7" fill={ORANGE_DARK} />
      <rect x="130" y="122" width="22" height="24" rx="7" fill={ORANGE_DARK} />
      <rect x="6" y="54" width="24" height="36" rx="8" fill={ORANGE_DARK} />
      <rect x="150" y="54" width="24" height="36" rx="8" fill={ORANGE_DARK} />
      <rect x="36" y="6" width="20" height="22" rx="6" fill={ORANGE_LIGHT} />
      <rect x="124" y="6" width="20" height="22" rx="6" fill={ORANGE_LIGHT} />
      <rect x="22" y="22" width="136" height="106" rx="22" fill={ORANGE} />
      <rect x="30" y="28" width="120" height="24" rx="12" fill={ORANGE_LIGHT} opacity="0.48" />
      <rect x="52" y="58" width="20" height="26" rx="10" fill="#181210" />
      <rect x="108" y="58" width="20" height="26" rx="10" fill="#181210" />
      <circle cx="58" cy="65" r="4" fill="#FFF" opacity="0.8" />
      <circle cx="114" cy="65" r="4" fill="#FFF" opacity="0.8" />
      {mood === "hype" ? (
        <path d="M 66 94 Q 90 116 114 94" stroke="#181210" strokeWidth="7" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M 74 96 Q 90 108 106 96" stroke="#181210" strokeWidth="6" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
};

// --- MascotBot Live Kill Counter Card ---
export const KillCounterBot: React.FC<{
  totalKills: number;
  label?: string;
  color?: string;
  style?: React.CSSProperties;
}> = ({ totalKills, label = "KILLS", color = ORANGE, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 260, mass: 0.65 } });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        background: "rgba(12,14,20,0.92)",
        border: `2.5px solid ${color}`,
        borderRadius: 24,
        padding: "10px 22px 10px 14px",
        boxShadow: `0 16px 40px rgba(0,0,0,0.65), 0 0 28px ${color}33`,
        transform: `scale(${0.88 + 0.12 * pop})`,
        ...style,
      }}
    >
      <MiniMascotBot size={58} mood="hype" />
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.0 }}>
        <span style={{ fontFamily: theme.mono, fontSize: 16, fontWeight: 700, color: "rgba(255,255,255,0.65)" }}>
          {label}
        </span>
        <span style={{ fontFamily: theme.font, fontSize: 40, fontWeight: 800, color: "#FFF", letterSpacing: "-0.03em" }}>
          {totalKills}K
        </span>
      </div>
    </div>
  );
};

// --- Single-Word Figma Selection-Box Captions (from saved V3 faceless pattern) ---
export const FigmaCaptions: React.FC<{
  words: CS2V2Word[];
  t: number;
  fontSize?: number;
  maxWords?: number;
  style?: React.CSSProperties;
}> = ({ words, t, fontSize = 52, maxWords = 3, style }) => {
  if (!words.length) return null;
  const chunks: CS2V2Word[][] = [];
  let cur: CS2V2Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= maxWords || /[.?!,]$/.test(w.w)) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);

  const active = chunks.find((c, i) => {
    const next = chunks[i + 1];
    const maxEnd = next ? Math.min(next[0].start, c[c.length - 1].end + 0.55) : c[c.length - 1].end + 0.55;
    return t >= c[0].start && t < maxEnd;
  });
  if (!active) return null;

  // Strictly show ONLY words that have ALREADY started being spoken (never before!)
  const visible = active.filter((w) => t >= w.start);
  if (!visible.length) return null;
  const activeIdx = visible.length - 1;

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "10px 16px",
        pointerEvents: "none",
        ...style,
      }}
    >
      {visible.map((w, idx) => {
        const isAct = idx === activeIdx;
        return (
          <span
            key={`${w.start}-${idx}`}
            style={{
              position: "relative",
              fontFamily: theme.font,
              fontWeight: 800,
              fontSize,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              color: isAct ? "#FFFFFF" : "rgba(255,255,255,0.72)",
              background: isAct ? "rgba(56,189,248,0.28)" : "rgba(10,12,18,0.68)",
              border: isAct ? `3px solid ${BLUE}` : "2px solid rgba(255,255,255,0.14)",
              borderRadius: 8,
              padding: isAct ? "5px 16px 7px" : "5px 12px 7px",
              textShadow: "0 6px 20px rgba(0,0,0,0.85)",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {w.w}
            {isAct && (
              <>
                {[
                  { top: -6, left: -6 },
                  { top: -6, right: -6 },
                  { bottom: -6, left: -6 },
                  { bottom: -6, right: -6 },
                ].map((pos, k) => (
                  <span
                    key={k}
                    style={{
                      position: "absolute",
                      width: 10,
                      height: 10,
                      background: "#FFF",
                      border: `2px solid ${BLUE}`,
                      borderRadius: 2,
                      ...pos,
                    }}
                  />
                ))}
              </>
            )}
          </span>
        );
      })}
    </div>
  );
};

// --- Upgraded Clean Streamer Facecam PiP (tighter zoom, zero chat clutter, vibrant grade) ---
export const CleanFacecamPiP: React.FC<{
  clipId: string;
  folder?: string;
  startFromFrames?: number;
  playbackRate?: number;
  accent?: string;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}> = ({
  clipId,
  folder = "clips_v2",
  startFromFrames = 0,
  playbackRate = 1,
  accent = BLUE,
  width = 460,
  height = 360,
  style,
}) => (
  <div
    style={{
      position: "relative",
      width,
      height,
      borderRadius: 34,
      overflow: "hidden",
      border: `3.5px solid ${accent}`,
      boxShadow: `0 24px 64px rgba(0,0,0,0.85), 0 0 36px ${accent}33`,
      background: "#0B0D14",
      ...style,
    }}
  >
    {/* Slight scale + tighter crop keeps ONLY face & shoulders clean (no chat text!) */}
    <OffthreadVideo
      src={projectFile("your_cs2_project", `work/${folder}/${clipId}.mp4`)}
      startFrom={startFromFrames}
      playbackRate={playbackRate}
      muted
      style={{
        position: "absolute",
        width: 2450,
        height: 1378,
        left: -25,
        top: -1028,
        filter: "contrast(1.1) saturate(1.14) brightness(1.06)",
      }}
    />
    {/* Crisp subtle vignette inside facecam */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 45%, transparent 62%, rgba(0,0,0,0.42) 100%)",
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 14,
        left: 16,
        display: "flex",
        alignItems: "center",
        gap: 8,
        background: "rgba(10,12,18,0.84)",
        border: "1.5px solid rgba(255,255,255,0.22)",
        borderRadius: 99,
        padding: "4px 14px",
        fontFamily: theme.mono,
        fontSize: 17,
        fontWeight: 700,
        color: "#FFF",
      }}
    >
      <span style={{ width: 8, height: 8, borderRadius: 4, background: "#EF4444" }} />
      YOUR_CHANNEL
    </div>
  </div>
);
