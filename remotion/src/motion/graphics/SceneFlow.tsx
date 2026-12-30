import React from "react";
import { AbsoluteFill } from "remotion";
import { cueTime, fitLine, PipPosition, sprSec, Stage, useMotionTime } from "../primitives";
import { ACCENT_RGB, SPRING_IN, theme } from "../theme";
import { MotionItem } from "../types";

type FlowNode = string | { title: string; sub?: string };

/** Full-frame 3-4 node horizontal process diagram with animated connectors + optional SpeakerPip. */
export const SceneFlow: React.FC<{ item: MotionItem }> = ({ item }) => {
  const { frame, fps, t } = useMotionTime();
  const base = item.from as number;
  const pip = (item.pip as PipPosition | undefined) ?? "br";
  const title = item.title as string | undefined;
  const nodes = (item.nodes as FlowNode[] | undefined) ?? [];
  const headP = sprSec(frame, fps, base, SPRING_IN);

  let active = 0;
  nodes.forEach((_, i) => {
    if (t >= cueTime(item, `n${i}`, i * 0.45)) active = i;
  });

  return (
    <Stage item={item} pip={pip}>
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 100px", fontFamily: theme.font, gap: 44 }}>
        {title ? (
          <div
            style={{
              fontSize: fitLine(title, 62, 1600).size,
              fontWeight: 800,
              letterSpacing: "-0.035em",
              color: theme.text,
              textAlign: "center",
              opacity: Math.min(1, headP * 1.4),
              transform: `translateY(${(1 - headP) * 18}px)`,
            }}
          >
            {title}
          </div>
        ) : null}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
          {nodes.map((raw, i) => {
            const node = typeof raw === "string" ? { title: raw } : raw;
            const at = cueTime(item, `n${i}`, i * 0.45);
            const p = sprSec(frame, fps, at, SPRING_IN);
            const isCurrent = i === active;
            const connP = i < nodes.length - 1 ? sprSec(frame, fps, at + 0.16, SPRING_IN) : 0;

            return (
              <React.Fragment key={i}>
                <div
                  style={{
                    flex: 1,
                    minHeight: 220,
                    padding: "28px 30px",
                    borderRadius: 24,
                    background: isCurrent ? `rgba(${ACCENT_RGB}, 0.14)` : theme.surface,
                    border: `1.5px solid ${isCurrent ? theme.accent : theme.surfaceBorder}`,
                    boxShadow: theme.shadow,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    gap: 10,
                    opacity: Math.min(1, p * 1.4),
                    transform: `translateY(${(1 - p) * 26}px) scale(${0.95 + 0.05 * p})`,
                  }}
                >
                  <div style={{ fontFamily: theme.mono, fontSize: 18, fontWeight: 700, color: isCurrent ? theme.accent : theme.muted }}>
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div style={{ fontSize: fitLine(node.title, 34, 340).size, fontWeight: 800, color: theme.text, letterSpacing: "-0.025em" }}>
                    {node.title}
                  </div>
                  {node.sub ? <div style={{ fontSize: 22, fontWeight: 500, color: theme.muted }}>{node.sub}</div> : null}
                </div>
                {i < nodes.length - 1 ? (
                  <div style={{ width: 44, height: 4, borderRadius: 2, background: theme.accentGrad, transform: `scaleX(${connP})`, transformOrigin: "left", opacity: connP }} />
                ) : null}
              </React.Fragment>
            );
          })}
        </div>
      </AbsoluteFill>
    </Stage>
  );
};
