import React from "react";
import { AnimatedCounter, fitLine, sprSec, useChainPhase, useMotionTime } from "../primitives";
import { SPRING_IN, theme } from "../theme";
import { MotionItem } from "../types";

/** Side-column animated metric readout (`AnimatedCounter` + label + optional subline). */
export const MetricCard: React.FC<{ item: MotionItem }> = ({ item }) => {
  const { frame, fps } = useMotionTime();
  const chain = useChainPhase(item);
  const side = item.side ?? "left";
  const base = item.from as number;
  const p = sprSec(frame, fps, base, SPRING_IN);

  const value = typeof item.value === "number" ? item.value : 0;
  const decimals = typeof item.decimals === "number" ? item.decimals : 0;
  const prefix = (item.prefix as string | undefined) ?? "";
  const suffix = (item.suffix as string | undefined) ?? "";
  const label = (item.label as string | undefined) ?? "";
  const sub = item.sub as string | undefined;
  const tag = item.tag as string | undefined;

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: side === "left" ? 84 : undefined,
        right: side === "right" ? 84 : undefined,
        width: 720,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        opacity: (1 - chain.exit) * Math.min(1, p * 1.4),
        transform: `translateY(${(1 - p) * 28 - 18 * chain.exit}px)`,
        fontFamily: theme.font,
      }}
    >
      <div
        style={{
          padding: "36px 44px",
          borderRadius: 28,
          background: theme.surface,
          border: `1px solid ${theme.surfaceBorder}`,
          boxShadow: theme.shadow,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {tag ? (
          <div style={{ fontFamily: theme.mono, fontSize: 18, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: theme.accent }}>
            {tag}
          </div>
        ) : null}
        <div style={{ fontSize: 108, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.0, color: theme.text }}>
          <AnimatedCounter value={value} at={base + 0.08} decimals={decimals} prefix={prefix} suffix={suffix} />
        </div>
        {label ? (
          <div style={{ fontSize: fitLine(label, 38, 620).size, fontWeight: 700, color: theme.text, letterSpacing: "-0.02em" }}>
            {label}
          </div>
        ) : null}
        {sub ? <div style={{ fontSize: 24, fontWeight: 500, color: theme.muted }}>{sub}</div> : null}
      </div>
    </div>
  );
};
