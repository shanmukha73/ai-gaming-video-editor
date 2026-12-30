import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CutWord } from "../lib/edl";
import { theme } from "./theme";

const ALERT_WORDS = new Set([
  "ROBBING", "ROB", "ROBBERY", "COPS", "POLICE", "SURROUNDED", "FIRE", "SHOT",
  "SHIT", "FUCKING", "SUSPECT", "SUSPECTS", "ROADBLOCK", "EYES", "WILD", "RUN", "STUCK",
]);

const clean = (w: string) => w.replace(/[^A-Za-z0-9]/g, "").toUpperCase();

type Chunk = { words: CutWord[]; start: number; end: number };

const chunkWords = (words: CutWord[]): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: CutWord[] = [];
  for (const w of words) {
    const prev = cur[cur.length - 1];
    const gap = prev ? w.start - prev.end : 0;
    const len = cur.reduce((s, x) => s + x.w.length + 1, 0) + w.w.length;
    if (cur.length >= 3 || (cur.length > 0 && (gap > 0.38 || len > 20))) {
      chunks.push({ words: cur, start: cur[0].start, end: prev.end });
      cur = [w];
    } else {
      cur.push(w);
    }
  }
  if (cur.length) chunks.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
  return chunks;
};

/** Viral word-by-word highlighted captions for 16:9 gameplay/creator cuts. */
export const ViralCaptions: React.FC<{ words: CutWord[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const chunks = React.useMemo(() => chunkWords(words), [words]);
  const activeChunk = chunks.find((c) => t >= c.start - 0.04 && t <= c.end + 0.14);
  if (!activeChunk) return null;

  const pop = spring({
    frame: frame - Math.round(activeChunk.start * fps),
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.6 },
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 380,
        right: 220,
        bottom: 58,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "14px",
          padding: "12px 28px",
          borderRadius: 18,
          background: "rgba(10, 10, 12, 0.78)",
          border: "1.5px solid rgba(255, 255, 255, 0.14)",
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.55)",
          transform: `scale(${0.92 + 0.08 * pop})`,
          opacity: Math.min(1, pop * 1.6),
        }}
      >
        {activeChunk.words.map((w, i) => {
          const isCurrent = t >= w.start - 0.03 && t <= w.end + 0.06;
          const isAlert = ALERT_WORDS.has(clean(w.w));
          const color = isCurrent ? (isAlert ? "#EF4444" : "#FACC15") : "#FFFFFF";
          return (
            <span
              key={`${w.src_i}_${i}`}
              style={{
                fontFamily: theme.font,
                fontWeight: 900,
                fontSize: 44,
                letterSpacing: "-0.02em",
                textTransform: "uppercase",
                color,
                textShadow: "0 4px 14px rgba(0, 0, 0, 0.9), 0 0 2px rgba(0, 0, 0, 0.95)",
                transform: isCurrent ? "scale(1.08)" : "scale(1)",
                display: "inline-block",
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
