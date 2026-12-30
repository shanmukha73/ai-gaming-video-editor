import React from "react";
import { AbsoluteFill } from "remotion";
import { cueTime, fitLine, PipPosition, sprSec, Stage, useMotionTime } from "../primitives";
import { ACCENT_RGB, SPRING_IN, theme } from "../theme";
import { MotionItem } from "../types";

type CompareCol = { label?: string; title: string; points?: string[] };

/** Full-frame two-column comparison scene (`before` vs `after`, or `left` vs `right`) with optional SpeakerPip. */
export const SceneCompare: React.FC<{ item: MotionItem }> = ({ item }) => {
  const { frame, fps } = useMotionTime();
  const base = item.from as number;
  const pip = (item.pip as PipPosition | undefined) ?? "br";
  const heading = item.title as string | undefined;
  const left = (item.before as CompareCol | undefined) ?? (item.left as CompareCol | undefined) ?? { title: "Before", points: [] };
  const right = (item.after as CompareCol | undefined) ?? (item.right as CompareCol | undefined) ?? { title: "After", points: [] };

  const headP = sprSec(frame, fps, base, SPRING_IN);
  const leftP = sprSec(frame, fps, cueTime(item, "left", 0.1), SPRING_IN);
  const rightP = sprSec(frame, fps, cueTime(item, "right", 0.45), SPRING_IN);

  const renderCol = (col: CompareCol, p: number, highlight: boolean) => (
    <div
      style={{
        flex: 1,
        padding: "40px 44px",
        borderRadius: 28,
        background: highlight ? `rgba(${ACCENT_RGB}, 0.10)` : theme.surface,
        border: `1.5px solid ${highlight ? theme.accent : theme.surfaceBorder}`,
        boxShadow: theme.shadow,
        display: "flex",
        flexDirection: "column",
        gap: 20,
        opacity: Math.min(1, p * 1.4),
        transform: `translateY(${(1 - p) * 28}px)`,
      }}
    >
      {col.label ? (
        <div style={{ fontFamily: theme.mono, fontSize: 18, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: highlight ? theme.accent : theme.muted }}>
          {col.label}
        </div>
      ) : null}
      <div style={{ fontSize: fitLine(col.title, 46, 560).size, fontWeight: 800, letterSpacing: "-0.03em", color: theme.text }}>
        {col.title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 4 }}>
        {(col.points ?? []).map((pt, idx) => (
          <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 14, fontSize: 28, fontWeight: 500, color: highlight ? theme.text : theme.muted, lineHeight: 1.3 }}>
            <span style={{ color: highlight ? theme.accent : theme.faint, fontWeight: 800 }}>•</span>
            <span>{pt}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Stage item={item} pip={pip}>
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 120px", fontFamily: theme.font, gap: 36 }}>
        {heading ? (
          <div
            style={{
              fontSize: fitLine(heading, 64, 1500).size,
              fontWeight: 800,
              letterSpacing: "-0.035em",
              color: theme.text,
              textAlign: "center",
              opacity: Math.min(1, headP * 1.4),
              transform: `translateY(${(1 - headP) * 20}px)`,
            }}
          >
            {heading}
          </div>
        ) : null}
        <div style={{ display: "flex", gap: 36, alignItems: "stretch" }}>
          {renderCol(left, leftP, false)}
          {renderCol(right, rightP, true)}
        </div>
      </AbsoluteFill>
    </Stage>
  );
};
