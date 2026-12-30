import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { projectFile } from "../lib/edl";
import { theme } from "../motion/theme";
import { Cropped } from "../Short";
import type { Shot, VisualProps } from "../ShortV2";

export const bankRobberyShots = (): Shot[] => [{ from: 0, to: 999, layout: "full" }];

export const BankRobberyVisual: React.FC<VisualProps> = ({ t, segFrom, project, box }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const segAge = Math.max(0, t - segFrom);

  // Subtle kinetic zoom punch-in per cut; w=0.3164 is exact 9:16 from 16:9 (zero black bars, crops out bottom-left facecam)
  const punch = 1.0 + 0.06 * Math.min(1, segAge / 1.8);
  const flash = Math.max(0, 1 - segAge / 0.12) * 0.25;

  // 1. Opening Hook Banner ONLY on first segment (segFrom === 58.37, 0 -> 3.38s)
  const isHookSeg = Math.abs(segFrom - 58.37) < 0.05;
  const showHook = isHookSeg && segAge < 3.4;
  const hookP = isHookSeg ? spring({ frame, fps, config: { damping: 14, stiffness: 220, mass: 0.7 } }) : 0;
  const hookOut = interpolate(segAge, [2.9, 3.4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 2. Vault Loot Counter ONLY during vault blast (cutT 43.6 -> 51.11)
  const showLoot = t >= 43.6 && t <= 51.15;
  const lootP = showLoot ? spring({ frame: frame - Math.round((43.6 - segFrom) * fps), fps, config: { damping: 15, stiffness: 180 } }) : 0;
  const lootVal = showLoot ? Math.round(23940 * Math.min(1, Math.max(0, t - 43.6) / 0.85)) : 0;

  // 3. Finale Headline End Card ONLY on last 3.0s of final segment (segFrom === 116.01, 7.02s long -> segAge >= 4.0)
  const isFinalSeg = Math.abs(segFrom - 116.01) < 0.05;
  const showFinale = isFinalSeg && segAge >= 4.0;
  const finaleP = showFinale
    ? spring({ frame: frame - Math.round(4.0 * fps), fps, config: { damping: 16, stiffness: 170, mass: 0.8 } })
    : 0;

  // Dynamic X crop: on-foot character sits at x=0.21..0.53, getaway car sits at x=0.32..0.64; both exclude facecam (x < 0.19)
  const cropX = t >= 85.0 ? 0.32 : 0.21;

  return (
    <div style={{ position: "relative", width: box.w, height: box.h, overflow: "hidden", background: "#000" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${punch})`, transformOrigin: "50% 48%" }}>
        <Cropped
          src={projectFile(project, "out/proxy/screen_cut.mp4")}
          rect={{ x: cropX, y: 0.0, w: 0.3164 }}
          boxW={box.w}
          boxH={box.h}
          srcAR={16 / 9}
          startFrom={Math.round(segFrom * fps)}
        />
      </div>

      {flash > 0.01 ? <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${flash})`, pointerEvents: "none" }} /> : null}

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.72) 100%)",
          pointerEvents: "none",
        }}
      />

      {showHook ? (
        <div
          style={{
            position: "absolute",
            top: 130,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
            opacity: Math.min(1, hookP * 1.5) * hookOut,
            transform: `translateY(${(1 - hookP) * -28}px) scale(${0.92 + 0.08 * hookP})`,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: "8px 22px",
              borderRadius: 999,
              background: "#EF4444",
              color: "#FFFFFF",
              fontFamily: theme.mono,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: "0.14em",
              boxShadow: "0 8px 24px rgba(239,68,68,0.45)",
            }}
          >
            ★★★★ 4-STAR POLICE CHASE
          </div>
          <div
            style={{
              padding: "16px 32px",
              borderRadius: 20,
              background: "rgba(10, 10, 12, 0.88)",
              border: "2px solid rgba(250, 204, 21, 0.85)",
              color: "#FACC15",
              fontFamily: theme.font,
              fontWeight: 900,
              fontSize: 54,
              letterSpacing: "-0.02em",
              textAlign: "center",
              lineHeight: 1.05,
              textShadow: "0 4px 16px rgba(0,0,0,0.8)",
            }}
          >
            ULTIMATE BANK ROBBERY
          </div>
        </div>
      ) : null}

      {showLoot ? (
        <div
          style={{
            position: "absolute",
            top: 150,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: Math.min(1, lootP * 1.5),
            transform: `scale(${0.9 + 0.1 * lootP})`,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: "14px 32px",
              borderRadius: 20,
              background: "rgba(10, 10, 12, 0.88)",
              border: "2px solid #22C55E",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              boxShadow: "0 16px 40px rgba(0,0,0,0.55)",
            }}
          >
            <span style={{ fontFamily: theme.mono, fontSize: 18, fontWeight: 700, color: "#22C55E", letterSpacing: "0.14em" }}>
              VAULT BREACHED
            </span>
            <span style={{ fontFamily: theme.font, fontSize: 52, fontWeight: 900, color: "#FFFFFF", fontVariantNumeric: "tabular-nums" }}>
              ${lootVal.toLocaleString("en-US")}
            </span>
          </div>
        </div>
      ) : null}

      {showFinale ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `rgba(8, 10, 14, ${0.72 * finaleP})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 60px",
            gap: 18,
            opacity: finaleP,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: "8px 22px",
              borderRadius: 999,
              background: "rgba(34, 197, 94, 0.18)",
              border: "1.5px solid #22C55E",
              color: "#22C55E",
              fontFamily: theme.mono,
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: "0.16em",
            }}
          >
            0 EYES ON TARGET
          </div>
          <div
            style={{
              fontFamily: theme.font,
              fontWeight: 900,
              fontSize: 84,
              letterSpacing: "-0.03em",
              lineHeight: 1.0,
              textAlign: "center",
              color: "#FFFFFF",
              textShadow: "0 8px 30px rgba(0,0,0,0.7)",
              transform: `translateY(${(1 - finaleP) * 28}px)`,
            }}
          >
            SUSPECT
            <br />
            <span style={{ color: "#38BDF8" }}>ESCAPED</span>
          </div>
          <div style={{ fontFamily: theme.font, fontSize: 28, fontWeight: 600, color: theme.muted, textAlign: "center" }}>
            Roadblocks cleared · $23,940 secured
          </div>
        </div>
      ) : null}
    </div>
  );
};
