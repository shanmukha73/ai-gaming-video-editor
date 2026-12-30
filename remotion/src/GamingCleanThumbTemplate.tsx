import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { projectFile } from "./lib/edl";

const DISPLAY = '"Impact", "Arial Black", "Anton", "Segoe UI", system-ui, sans-serif';

// Bold glossy curved red arrow with thick white border & crisp drop shadow (matches reference!)
const CurvedRedArrow: React.FC<{
  x: number;
  y: number;
  width?: number;
  height?: number;
  flipX?: boolean;
  rotate?: number;
}> = ({ x, y, width = 230, height = 270, flipX = false, rotate = 0 }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 220 260"
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `${flipX ? "scaleX(-1) " : ""}rotate(${rotate}deg)`,
      filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.78))",
      zIndex: 35,
      overflow: "visible",
    }}
  >
    {/* White outer border stroke */}
    <path
      d="M126 16 C40 48 16 122 68 182 L44 202 L128 242 L136 146 L108 168 C68 124 84 68 156 36 Z"
      fill="#FF1E1E"
      stroke="#FFFFFF"
      strokeWidth={13}
      strokeLinejoin="round"
    />
    {/* Glossy inner highlight curve */}
    <path
      d="M126 24 C56 54 34 116 74 172"
      fill="none"
      stroke="rgba(255,255,255,0.42)"
      strokeWidth={9}
      strokeLinecap="round"
    />
  </svg>
);

type ShortCleanCfg = {
  game: "cs2" | "gta6";
  borderColor: string;
  bgImg: string;
  bgPos: string;
  line1: string;
  line2: string;
  line1Size?: number;
  line2Size?: number;
  logoWidth: number;
  logoTopOffset?: number;
  arrow: { x: number; y: number; w?: number; h?: number; flipX?: boolean; rotate?: number };
  // Optional crisp bottom-scrim strength so YT's title reads cleanly
  bottomDarken?: number;
};

const SHORT_CLEAN: Record<"cs2" | "cs2_viral" | "gta1" | "gta2", ShortCleanCfg> = {
  cs2_viral: {
    game: "cs2",
    borderColor: "#FBBF24",
    bgImg: "work/thumbs/cs2_viral_pistol_84.png",
    bgPos: "52% 52%",
    line1: "PISTOL 3K",
    line2: "12-11 CLUTCH!",
    line1Size: 146,
    line2Size: 118,
    logoWidth: 230,
    arrow: { x: 105, y: 760, w: 220, h: 260, flipX: false, rotate: -26 },
  },
  cs2: {
    game: "cs2",
    borderColor: "#FBBF24",
    bgImg: "work/thumbs/cs2_nuke_ak.png",
    bgPos: "60% 48%",
    line1: "TOP 5 CS2",
    line2: "CHAOS NOW!",
    line1Size: 138,
    line2Size: 128,
    logoWidth: 230,
    arrow: { x: 112, y: 690, w: 230, h: 270, flipX: false, rotate: -14 },
  },
  gta1: {
    game: "gta6",
    borderColor: "#FDE047",
    bgImg: "work/thumbs/gta6_blast.png",
    bgPos: "44% 52%",
    line1: "INSANE HOUSE",
    line2: "BLAST NOW",
    line1Size: 124,
    line2Size: 130,
    logoWidth: 360,
    arrow: { x: 125, y: 740, w: 235, h: 275, flipX: false, rotate: -12 },
  },
  gta2: {
    game: "gta6",
    borderColor: "#FDE047",
    bgImg: "work/thumbs/gta6_copcar_drive.png",
    bgPos: "50% 62%",
    line1: "I STOLE A",
    line2: "COP CAR!",
    line1Size: 138,
    line2Size: 142,
    logoWidth: 360,
    arrow: { x: 125, y: 760, w: 235, h: 275, flipX: false, rotate: -18 },
  },
};

// =========================================================================
// CLEAN HIGH-CTR 9:16 SHORTS THUMBNAIL (Reference Pattern + Official Logos!)
// =========================================================================
export const GamingCleanShortThumb: React.FC<{ variant: "cs2" | "cs2_viral" | "gta1" | "gta2" }> = ({ variant }) => {
  const c = SHORT_CLEAN[variant];
  const logoPath = c.game === "cs2" ? "_assets/logos/cs2_logo.png" : "_assets/logos/gta6_logo.png";

  return (
    <AbsoluteFill style={{ background: "#050914", overflow: "hidden", fontFamily: DISPLAY }}>
      {/* FULL-BLEED HERO GAMEPLAY IMAGE */}
      <Img
        src={projectFile("your_project", c.bgImg)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: c.bgPos,
          filter: "contrast(1.18) saturate(1.26) brightness(1.02)",
        }}
      />

      {/* Subtle top vignette for instant 0.2s white/yellow text readability + bottom scrim for YT title */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.22) 34%, rgba(0,0,0,0.04) 56%, rgba(0,0,0,0.16) 76%, rgba(0,0,0,0.78) 100%)",
        }}
      />

      {/* Crisp bright neon outer border frame (matches reference!) */}
      <div
        style={{
          position: "absolute",
          inset: 10,
          borderRadius: 24,
          border: `12px solid ${c.borderColor}`,
          boxShadow: `inset 0 0 28px ${c.borderColor}66, 0 0 24px ${c.borderColor}88`,
          pointerEvents: "none",
          zIndex: 40,
        }}
      />

      {/* MASSIVE 2-LINE STACKED HEADLINE (REAL MEASURED YT SAFE ZONE — clears 2:3 desktop/channel grid ~175px top crop + ⋮ menu!) */}
      <div
        style={{
          position: "absolute",
          top: 232,
          left: 46,
          right: 46,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 30,
        }}
      >
        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: c.line1Size ?? 132,
            lineHeight: 0.9,
            letterSpacing: 3,
            color: "#FFFFFF",
            WebkitTextStroke: "13px #000000",
            paintOrder: "stroke fill",
            textShadow: "0 11px 0 #000000, 0 18px 34px rgba(0,0,0,0.85)",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {c.line1}
        </div>
        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: c.line2Size ?? 132,
            lineHeight: 0.94,
            letterSpacing: 3,
            marginTop: 6,
            color: "#FDE047",
            WebkitTextStroke: "13px #000000",
            paintOrder: "stroke fill",
            textShadow: "0 11px 0 #000000, 0 0 36px rgba(253,224,71,0.45), 0 18px 34px rgba(0,0,0,0.85)",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {c.line2}
        </div>

        {/* OFFICIAL GAME LOGO directly below headline! */}
        <div
          style={{
            marginTop: c.logoTopOffset ?? 22,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {c.game === "cs2" ? (
            <div
              style={{
                width: c.logoWidth,
                height: c.logoWidth,
                borderRadius: 36,
                overflow: "hidden",
                border: "9px solid #FFFFFF",
                boxShadow: "0 14px 32px rgba(0,0,0,0.85), 0 0 32px rgba(251,191,36,0.55)",
              }}
            >
              <Img src={staticFile(logoPath)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          ) : (
            <Img
              src={staticFile(logoPath)}
              style={{
                width: c.logoWidth,
                height: "auto",
                filter: "drop-shadow(0 14px 28px rgba(0,0,0,0.9)) drop-shadow(0 0 24px rgba(236,72,153,0.4))",
              }}
            />
          )}
        </div>
      </div>

      {/* ONE BOLD CURVED RED ARROW pointing directly at the hero action! */}
      <CurvedRedArrow
        x={c.arrow.x}
        y={c.arrow.y}
        width={c.arrow.w}
        height={c.arrow.h}
        flipX={c.arrow.flipX}
        rotate={c.arrow.rotate}
      />
    </AbsoluteFill>
  );
};

// =========================================================================
// CLEAN HIGH-CTR 16:9 LONG-FORM THUMBNAIL (1280×720 — Official YT Standard!)
// Bottom-right corner kept 100% clear for YT duration pill (2:25 / 2:54)!
// =========================================================================
type LongCleanCfg = {
  game: "cs2" | "gta6";
  borderColor: string;
  bgImg: string;
  bgPos: string;
  line1: string;
  line2: string;
  logoWidth: number;
  arrow: { x: number; y: number; w: number; h: number; flipX?: boolean; rotate?: number };
};

const LONG_CLEAN: Record<"cs2" | "gta6", LongCleanCfg> = {
  cs2: {
    game: "cs2",
    borderColor: "#FBBF24",
    bgImg: "work/thumbs/cs2_nuke_ak.png",
    bgPos: "58% 50%",
    line1: "13 REAL KILLS",
    line2: "NO ASSISTS!",
    logoWidth: 162,
    arrow: { x: 655, y: 205, w: 165, h: 195, flipX: true, rotate: 22 },
  },
  gta6: {
    game: "gta6",
    borderColor: "#FDE047",
    bgImg: "work/thumbs/gta6_copcar_jack.png",
    bgPos: "54% 62%",
    line1: "GTA 6 HEIST",
    line2: "FULL CHAOS!",
    logoWidth: 232,
    arrow: { x: 605, y: 220, w: 165, h: 195, flipX: true, rotate: 16 },
  },
};

export const GamingCleanLongThumb: React.FC<{ variant: "cs2" | "gta6" }> = ({ variant }) => {
  const c = LONG_CLEAN[variant];
  const logoPath = c.game === "cs2" ? "_assets/logos/cs2_logo.png" : "_assets/logos/gta6_logo.png";

  return (
    <AbsoluteFill style={{ background: "#050914", overflow: "hidden", fontFamily: DISPLAY }}>
      <Img
        src={projectFile("your_project", c.bgImg)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: c.bgPos,
          filter: "contrast(1.18) saturate(1.26) brightness(1.02)",
        }}
      />

      {/* Strong left readability gradient leaving right hero action bright & clear */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.52) 42%, rgba(0,0,0,0.06) 72%, rgba(0,0,0,0.18) 100%)",
        }}
      />

      {/* Neon outer border */}
      <div
        style={{
          position: "absolute",
          inset: 8,
          borderRadius: 18,
          border: `10px solid ${c.borderColor}`,
          boxShadow: `inset 0 0 22px ${c.borderColor}66`,
          pointerEvents: "none",
          zIndex: 40,
        }}
      />

      {/* LEFT BIG 2-LINE STACK + OFFICIAL GAME LOGO */}
      <div
        style={{
          position: "absolute",
          top: 48,
          bottom: 48,
          left: 48,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          alignItems: "flex-start",
          zIndex: 30,
        }}
      >
        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: 112,
            lineHeight: 0.9,
            letterSpacing: 2,
            color: "#FFFFFF",
            WebkitTextStroke: "10px #000000",
            paintOrder: "stroke fill",
            textShadow: "0 9px 0 #000000, 0 16px 30px rgba(0,0,0,0.85)",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {c.line1}
        </div>
        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: 112,
            lineHeight: 0.94,
            letterSpacing: 2,
            marginTop: 6,
            color: "#FDE047",
            WebkitTextStroke: "10px #000000",
            paintOrder: "stroke fill",
            textShadow: "0 9px 0 #000000, 0 0 28px rgba(253,224,71,0.45), 0 16px 30px rgba(0,0,0,0.85)",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {c.line2}
        </div>

        <div style={{ marginTop: 28 }}>
          {c.game === "cs2" ? (
            <div
              style={{
                width: c.logoWidth,
                height: c.logoWidth,
                borderRadius: 28,
                overflow: "hidden",
                border: "7px solid #FFFFFF",
                boxShadow: "0 12px 26px rgba(0,0,0,0.85)",
              }}
            >
              <Img src={staticFile(logoPath)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          ) : (
            <Img
              src={staticFile(logoPath)}
              style={{
                width: c.logoWidth,
                height: "auto",
                filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.92))",
              }}
            />
          )}
        </div>
      </div>

      {/* ONE BOLD CURVED RED ARROW pointing toward hero gameplay on right */}
      <CurvedRedArrow
        x={c.arrow.x}
        y={c.arrow.y}
        width={c.arrow.w}
        height={c.arrow.h}
        flipX={c.arrow.flipX}
        rotate={c.arrow.rotate}
      />
    </AbsoluteFill>
  );
};
