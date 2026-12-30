import React from "react";
import { cueTime, fitLine, sprSec, useChainPhase, useMotionTime } from "../primitives";
import { ACCENT_RGB, SPRING_IN, theme } from "../theme";
import { MotionItem } from "../types";

type StepEntry = string | { title: string; sub?: string };

/** Progressive 2-4 step list that lights up on spoken `cues` (`s0`, `s1`, ...). */
export const StepsCard: React.FC<{ item: MotionItem }> = ({ item }) => {
  const { frame, fps, t } = useMotionTime();
  const chain = useChainPhase(item);
  const side = item.side ?? "left";
  const title = item.title as string | undefined;
  const steps = (item.steps as StepEntry[] | undefined) ?? [];
  const base = item.from as number;
  const headP = sprSec(frame, fps, base, SPRING_IN);

  let active = 0;
  steps.forEach((_, i) => {
    if (t >= cueTime(item, `s${i}`, i * 0.45)) active = i;
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: side === "left" ? 84 : undefined,
        right: side === "right" ? 84 : undefined,
        width: 760,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 16,
        opacity: 1 - chain.exit,
        transform: `translateY(${-18 * chain.exit}px)`,
        fontFamily: theme.font,
      }}
    >
      {title ? (
        <div
          style={{
            fontSize: fitLine(title, 44, 740).size,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: theme.text,
            textShadow: theme.textShadow,
            marginBottom: 8,
            opacity: Math.min(1, headP * 1.4),
            transform: `translateY(${(1 - headP) * 18}px)`,
          }}
        >
          {title}
        </div>
      ) : null}
      {steps.map((raw, i) => {
        const entry = typeof raw === "string" ? { title: raw } : raw;
        const at = cueTime(item, `s${i}`, i * 0.45);
        const p = sprSec(frame, fps, at, SPRING_IN);
        const isCurrent = i === active;
        const fitted = fitLine(entry.title, 34, 600);
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "18px 24px",
              borderRadius: 20,
              background: isCurrent ? `rgba(${ACCENT_RGB}, 0.14)` : theme.surface,
              border: `1px solid ${isCurrent ? theme.accent : theme.surfaceBorder}`,
              boxShadow: theme.shadow,
              opacity: Math.min(1, p * 1.4),
              transform: `translateX(${(1 - p) * (side === "left" ? -28 : 28)}px)`,
            }}
          >
            <div
              style={{
                minWidth: 42,
                height: 42,
                borderRadius: 12,
                background: isCurrent ? theme.accentGrad : "rgba(255,255,255,0.08)",
                color: isCurrent ? theme.ink : theme.text,
                fontFamily: theme.mono,
                fontWeight: 700,
                fontSize: 18,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontSize: fitted.size, fontWeight: 700, color: theme.text, letterSpacing: "-0.02em" }}>
                {entry.title}
              </div>
              {entry.sub ? (
                <div style={{ fontSize: 22, fontWeight: 500, color: theme.muted }}>{entry.sub}</div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};
