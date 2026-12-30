import React from "react";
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

export type CaptionLine = {
  start: number;
  end: number;
  text: string;
  mood?: "normal" | "funny" | "intense";
};

export type MasterClip = {
  id: string;
  file: string;
  dur: number;
  label: string;
  sub?: string;
  kills?: number;       // Verified YOUR_CHANNEL primary kills ONLY (0 for funny/GTA!)
  chapter?: string;     // Chapter header card shown right BEFORE clip (Long-form only)
  reaction?: string;    // Tiny comic bubble on circle-cam lip (Shorts only, e.g. "2K!", "HAHA!", "BOOM!")
  trimStart?: number;   // Optional exact trim offset (s)
  focusX?: number;      // Horizontal pan focus % for 9:16 vertical cover crop (default 50 = center)
  captions: CaptionLine[];
};

export type MasterVideoProps = {
  title: string;
  game: "cs2" | "gta6";
  audioFile: string;
  ctaText: string;
  clips: MasterClip[];
};

const FONT = '"Inter", "Segoe UI", "Roboto", system-ui, sans-serif';

// Measured exact bottom-left webcam box in raw 1920x1080 your_project footage:
// Tighter crop slicing off stray bottom-left CS2/GTA HUD text while keeping face & shoulders crisp!
const CAM_X = 96;
const CAM_Y = 720;
const CAM_SZ = 330;

// Clean full-screen circular webcam overlay anchored top-center (approved reference screenshot!)
const TopCircleFacecam: React.FC<{
  src: string;
  startFromFrames: number;
  accent: string;
  reaction?: string;
  clipDurFrames: number;
}> = ({ src, startFromFrames, accent, reaction, clipDurFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = 292; // circle diameter (px)
  const scale = d / CAM_SZ;
  const pop = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 12, stiffness: 190 } });
  const reactVis = reaction && frame >= 8 && frame <= Math.min(clipDurFrames - 10, 115);

  return (
    <div
      style={{
        position: "absolute",
        top: 64,
        left: "50%",
        width: d,
        height: d,
        transform: "translateX(-50%)",
        zIndex: 20,
      }}
    >
      {/* Subtle outer glow ring */}
      <div
        style={{
          position: "absolute",
          inset: -6,
          borderRadius: 9999,
          border: `5px solid ${accent}`,
          boxShadow: `0 10px 36px rgba(0,0,0,0.62), 0 0 26px ${accent}99`,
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

      {/* Optional brief comic reaction bubble popping on the bottom-left lip of the circle cam */}
      {reactVis && (
        <div
          style={{
            position: "absolute",
            bottom: -6,
            left: -18,
            transform: `scale(${pop}) rotate(-6deg)`,
            transformOrigin: "80% 50%",
            background: "#FFFFFF",
            color: "#0F172A",
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 32,
            letterSpacing: -0.5,
            padding: "8px 18px",
            borderRadius: 24,
            border: `4px solid ${accent}`,
            boxShadow: "0 8px 22px rgba(0,0,0,0.45)",
            whiteSpace: "nowrap",
          }}
        >
          {reaction}
        </div>
      )}
    </div>
  );
};

// Clean, high-contrast YouTube safe-area caption renderer (max 2 lines, zero clutter!)
const ActiveCaption: React.FC<{
  lines: CaptionLine[];
  t: number;
  bottomPx: number;
  isShort: boolean;
  accent: string;
}> = ({ lines, t, bottomPx, isShort, accent }) => {
  const active = lines.find((l) => t >= l.start - 0.06 && t <= l.end + 0.14);
  if (!active || !active.text.trim()) return null;
  const mood = active.mood || "normal";
  const fg = mood === "funny" ? "#FDE047" : mood === "intense" ? "#FFFFFF" : "#F8FAFC";
  const bg = mood === "intense" ? `${accent}CC` : "rgba(5, 10, 22, 0.78)";
  const bd = mood === "funny" ? "rgba(253, 224, 71, 0.55)" : "rgba(255, 255, 255, 0.16)";

  return (
    <div
      style={{
        position: "absolute",
        bottom: bottomPx,
        left: isShort ? 44 : 160,
        right: isShort ? 108 : 160,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 25,
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: isShort ? 42 : 34,
          lineHeight: 1.2,
          color: fg,
          background: bg,
          border: `2px solid ${bd}`,
          padding: isShort ? "12px 24px" : "9px 22px",
          borderRadius: 14,
          textAlign: "center",
          textShadow: "0 3px 10px rgba(0,0,0,0.8)",
          boxShadow: "0 10px 28px rgba(0,0,0,0.45)",
          maxWidth: isShort ? 860 : 1220,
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

// Brief subtle closing CTA card shown ONLY AFTER final payoff completes (1.4s on Shorts)
const ShortClosingCTA: React.FC<{ text: string; accent: string; durF: number }> = ({ text, accent, durF }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const fade = interpolate(frame, [durF - 8, durF], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, rgba(4,8,18,0.84) 0%, rgba(8,14,28,0.92) 100%)",
        alignItems: "center",
        justifyContent: "center",
        opacity: fade,
        zIndex: 40,
      }}
    >
      <div
        style={{
          transform: `scale(${0.86 + 0.14 * s})`,
          textAlign: "center",
          padding: "0 80px",
          fontFamily: FONT,
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "8px 22px",
            borderRadius: 999,
            background: `${accent}33`,
            border: `2px solid ${accent}`,
            color: accent,
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 3,
            marginBottom: 22,
          }}
        >
          YOUR_CHANNEL
        </div>
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 56,
            fontWeight: 900,
            lineHeight: 1.15,
            letterSpacing: -0.5,
            textShadow: `0 0 36px ${accent}77`,
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =========================================================================
// 1. SHORTS (1080x1920, 60 FPS): FULL-SCREEN GAMEPLAY + TOP-CENTER CIRCLE CAM
// =========================================================================
const ShortClipView: React.FC<{
  clip: MasterClip;
  game: "cs2" | "gta6";
  accent: string;
  cumKills: number;
  totalKills: number;
}> = ({ clip, game, accent, cumKills, totalKills }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const durF = Math.round(clip.dur * fps);
  const src = projectFile("your_project", `work/master_v3/clips/${clip.file}`);
  const startFrom = Math.round((clip.trimStart || 0) * fps);

  // Subtle quick punch-in at clip start (zero harsh random shaking!)
  const enterZoom = interpolate(frame, [0, 12], [1.045, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const fade = interpolate(frame, [0, 5, durF - 5, durF], [0.2, 1, 1, 0.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 1920x1080 -> fill full 1080x1920 cleanly (scale = 1920 / 1080 = 1.7778 -> width 3413px, height 1920px!)
  const scale = 1920 / 1080;
  const fullW = 1920 * scale;
  const focusX = clip.focusX ?? 50;
  const leftOffset = -((fullW - 1080) * (focusX / 100));

  return (
    <AbsoluteFill style={{ background: "#050914", overflow: "hidden", opacity: fade }}>
      {/* FULL-SCREEN VERTICAL GAMEPLAY (NO half-screen split! NO black bars!) */}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${enterZoom})` }}>
        <OffthreadVideo
          src={src}
          muted
          startFrom={startFrom}
          style={{
            position: "absolute",
            width: fullW,
            height: 1920,
            left: leftOffset,
            top: 0,
            maxWidth: "none",
          }}
        />
      </div>

      {/* Subtle top & bottom gradient scrims for crisp facecam & caption legibility */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,8,18,0.46) 0%, rgba(4,8,18,0) 24%, rgba(4,8,18,0) 62%, rgba(4,8,18,0.52) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* TOP-CENTER CIRCULAR FACECAM OVERLAY (matched to approved reference screenshot!) */}
      <TopCircleFacecam
        src={src}
        startFromFrames={startFrom}
        accent={accent}
        reaction={clip.reaction}
        clipDurFrames={durF}
      />

      {/* Minimal safe-area badge cleanly below circle cam & reaction bubble (zero overlap!) */}
      <div
        style={{
          position: "absolute",
          top: 404,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: 10,
          alignItems: "center",
          fontFamily: FONT,
          zIndex: 22,
        }}
      >
        <span
          style={{
            background: "rgba(6,12,24,0.8)",
            border: `2px solid ${accent}88`,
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

      {/* Synced Hindi -> English captions strictly inside YouTube Shorts safe zone */}
      <ActiveCaption lines={clip.captions} t={t} bottomPx={408} isShort accent={accent} />

      {/* Tiny subtle YOUR_CHANNEL watermark top-left */}
      <div
        style={{
          position: "absolute",
          top: 34,
          left: 34,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 19,
          letterSpacing: 2,
          color: "rgba(255,255,255,0.72)",
          textShadow: "0 2px 8px rgba(0,0,0,0.75)",
          zIndex: 22,
        }}
      >
        YOUR_CHANNEL
      </div>
    </AbsoluteFill>
  );
};

export const GamingShort: React.FC<MasterVideoProps> = ({ game, audioFile, ctaText, clips }) => {
  const { fps } = useVideoConfig();
  const accent = game === "cs2" ? "#38BDF8" : "#F43F5E";
  const totalKills = clips.reduce((s, c) => s + (c.kills || 0), 0);
  const ctaDurF = Math.round(1.5 * fps);

  let cursor = 0;
  let runningKills = 0;

  return (
    <AbsoluteFill style={{ background: "#050914" }}>
      <Audio src={projectFile("your_project", `work/master_v3/audio/${audioFile}`)} />
      {clips.map((clip) => {
        const from = cursor;
        const durF = Math.round(clip.dur * fps);
        runningKills += clip.kills || 0;
        const ck = runningKills;
        cursor += durF;
        return (
          <Sequence key={clip.id} from={from} durationInFrames={durF}>
            <ShortClipView clip={clip} game={game} accent={accent} cumKills={ck} totalKills={totalKills} />
          </Sequence>
        );
      })}
      <Sequence from={cursor} durationInFrames={ctaDurF}>
        <ShortClosingCTA text={ctaText} accent={accent} durF={ctaDurF} />
      </Sequence>
    </AbsoluteFill>
  );
};

// =========================================================================
// 2. LONG-FORM (1920x1080, 60 FPS): WIDESCREEN + CHAPTERS + END-SCREEN SPACE
// =========================================================================
const ChapterCard: React.FC<{ label: string; accent: string; durF: number }> = ({ label, accent, durF }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 12, durF - 14, durF], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 50%, #101E38 0%, #050914 76%)",
        alignItems: "center",
        justifyContent: "center",
        opacity: op,
      }}
    >
      <div style={{ fontFamily: FONT, textAlign: "center" }}>
        <div style={{ color: accent, fontSize: 28, fontWeight: 900, letterSpacing: 6, marginBottom: 14 }}>YOUR_CHANNEL</div>
        <div style={{ color: "#FFFFFF", fontSize: 78, fontWeight: 900, letterSpacing: -1 }}>{label}</div>
        <div style={{ width: 120, height: 6, background: accent, borderRadius: 4, margin: "24px auto 0" }} />
      </div>
    </AbsoluteFill>
  );
};

const LongOutro: React.FC<{ accent: string; gameLabel: string }> = ({ accent, gameLabel }) => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(ellipse at 50% 42%, #0F1D36 0%, #050914 78%)",
      fontFamily: FONT,
      color: "#FFFFFF",
    }}
  >
    <div style={{ position: "absolute", top: 72, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ color: accent, fontSize: 28, fontWeight: 900, letterSpacing: 5 }}>YOUR_CHANNEL • {gameLabel}</div>
      <div style={{ fontSize: 56, fontWeight: 900, marginTop: 8 }}>THANKS FOR WATCHING</div>
    </div>
    {/* Reserved clean slots for native YouTube Studio end-screen elements (NOT fake clickable buttons) */}
    <div style={{ position: "absolute", left: 160, top: 340, width: 520, height: 292, borderRadius: 18, border: "2px dashed rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.36)", fontSize: 22, fontWeight: 700 }}>
      NEXT VIDEO
    </div>
    <div style={{ position: "absolute", right: 160, top: 340, width: 520, height: 292, borderRadius: 18, border: "2px dashed rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.36)", fontSize: 22, fontWeight: 700 }}>
      RECOMMENDED
    </div>
    <div style={{ position: "absolute", left: "50%", bottom: 130, transform: "translateX(-50%)", width: 170, height: 170, borderRadius: 9999, border: `2px dashed ${accent}88`, display: "flex", alignItems: "center", justifyContent: "center", color: `${accent}CC`, fontSize: 20, fontWeight: 800 }}>
      SUBSCRIBE
    </div>
  </AbsoluteFill>
);

const LongClipView: React.FC<{
  clip: MasterClip;
  game: "cs2" | "gta6";
  accent: string;
  cumKills: number;
  totalKills: number;
}> = ({ clip, game, accent, cumKills, totalKills }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const durF = Math.round(clip.dur * fps);
  const src = projectFile("your_project", `work/master_v3/clips/${clip.file}`);
  const startFrom = Math.round((clip.trimStart || 0) * fps);
  const fade = interpolate(frame, [0, 8, durF - 8, durF], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#050914", opacity: fade }}>
      <OffthreadVideo
        src={src}
        muted
        startFrom={startFrom}
        style={{ width: 1920, height: 1080, objectFit: "cover" }}
      />
      {/* Top-left subtle YOUR_CHANNEL label + clip tag (clear of radar, score panel & killfeed!) */}
      <div
        style={{
          position: "absolute",
          top: 24,
          left: 278,
          display: "flex",
          gap: 10,
          alignItems: "center",
          fontFamily: FONT,
        }}
      >
        <span style={{ background: "rgba(6,12,24,0.8)", border: `2px solid ${accent}88`, color: "#FFF", fontWeight: 900, fontSize: 17, padding: "4px 12px", borderRadius: 999 }}>
          {clip.label}
        </span>
        {game === "cs2" && totalKills > 0 && (
          <span style={{ background: accent, color: "#04101C", fontWeight: 900, fontSize: 17, padding: "4px 12px", borderRadius: 999 }}>
            {`VERIFIED KILLS ${cumKills}/${totalKills}`}
          </span>
        )}
      </div>
      <ActiveCaption lines={clip.captions} t={t} bottomPx={110} isShort={false} accent={accent} />
    </AbsoluteFill>
  );
};

export const GamingLong: React.FC<MasterVideoProps> = ({ game, audioFile, clips }) => {
  const { fps } = useVideoConfig();
  const accent = game === "cs2" ? "#38BDF8" : "#F43F5E";
  const totalKills = clips.reduce((s, c) => s + (c.kills || 0), 0);
  const chapDurF = Math.round(1.8 * fps);
  const outroDurF = Math.round(4.0 * fps);

  let cursor = 0;
  let runningKills = 0;

  return (
    <AbsoluteFill style={{ background: "#050914" }}>
      <Audio src={projectFile("your_project", `work/master_v3/audio/${audioFile}`)} />
      {clips.map((clip) => {
        const elems: React.ReactNode[] = [];
        if (clip.chapter) {
          const chFrom = cursor;
          elems.push(
            <Sequence key={`${clip.id}_ch`} from={chFrom} durationInFrames={chapDurF}>
              <ChapterCard label={clip.chapter} accent={accent} durF={chapDurF} />
            </Sequence>,
          );
          cursor += chapDurF;
        }
        const from = cursor;
        const durF = Math.round(clip.dur * fps);
        runningKills += clip.kills || 0;
        const ck = runningKills;
        cursor += durF;
        elems.push(
          <Sequence key={clip.id} from={from} durationInFrames={durF}>
            <LongClipView clip={clip} game={game} accent={accent} cumKills={ck} totalKills={totalKills} />
          </Sequence>,
        );
        return elems;
      })}
      <Sequence from={cursor} durationInFrames={outroDurF}>
        <LongOutro accent={accent} gameLabel={game === "cs2" ? "CS2 HIGHLIGHTS" : "GTA 6 STORY"} />
      </Sequence>
    </AbsoluteFill>
  );
};
