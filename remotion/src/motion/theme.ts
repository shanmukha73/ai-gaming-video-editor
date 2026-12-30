import { loadFont as loadMonoFont } from "@remotion/google-fonts/IBMPlexMono";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";
import { getInputProps, spring, SpringConfig } from "remotion";

/**
 * CUSTOMIZE (`setup-editor`):
 * Minimalist Keynote design tokens — deep obsidian canvas, crisp Plus Jakarta Sans + IBM Plex Mono,
 * subtle 1px matte borders, and sky-to-indigo accent gradient.
 */
const inputs = (() => {
  try {
    return getInputProps() as { accent?: string; accent2?: string };
  } catch {
    return {} as { accent?: string; accent2?: string };
  }
})();

export const ACCENT = inputs.accent ?? "#38BDF8";
export const ACCENT2 = inputs.accent2 ?? (inputs.accent ? inputs.accent : "#818CF8");
export const ACCENT_GRAD = `linear-gradient(90deg, ${ACCENT}, ${ACCENT2})`;

const hx = ACCENT.replace("#", "").padEnd(6, "0");
export const ACCENT_RGB = `${parseInt(hx.slice(0, 2), 16)},${parseInt(hx.slice(2, 4), 16)},${parseInt(hx.slice(4, 6), 16)}`;

export const { fontFamily } = loadFont("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["latin"],
});

export const { fontFamily: monoFamily } = loadMonoFont("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});

/** Backdrop used behind framed window layouts (`layout.window`) and full-frame scenes (`Stage`). */
export const CANVAS_BG = "radial-gradient(1100px 750px at 50% 18%, #17181D 0%, #0A0A0C 80%)";

/** Optional accent border gradient when `layout.cardEdge` is enabled. */
export const EDGE_GRADIENT = `linear-gradient(135deg, ${ACCENT} 0%, ${ACCENT2} 100%)`;

export const theme = {
  font: fontFamily,
  mono: monoFamily,
  bg: "#0A0A0C",
  surface: "rgba(24, 25, 30, 0.92)",
  surfaceBorder: "rgba(255, 255, 255, 0.09)",
  text: "#F8FAFC",
  white: "#FFFFFF",
  ink: "#09090B",
  muted: "rgba(248, 250, 252, 0.68)",
  faint: "rgba(248, 250, 252, 0.45)",
  accent: ACCENT,
  accent2: ACCENT2,
  accentGrad: ACCENT_GRAD,
  positive: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
  shadow: "0 24px 60px rgba(0, 0, 0, 0.50)",
  textShadow: "0 2px 12px rgba(0, 0, 0, 0.45)",
};

export const SPRING_IN: Partial<SpringConfig> = { damping: 21, stiffness: 180, mass: 0.8 };
export const SPRING_POP: Partial<SpringConfig> = { damping: 16, stiffness: 215, mass: 0.7 };
export const SPRING_SOFT: Partial<SpringConfig> = { damping: 24, stiffness: 130, mass: 0.95 };
export const SPRING_MORPH: Partial<SpringConfig> = { damping: 20, stiffness: 155, mass: 0.85 };

export const springAt = (
  frame: number,
  fps: number,
  startFrame: number,
  config = SPRING_IN,
  durationInFrames?: number,
) => spring({ frame: frame - startFrame, fps, config, durationInFrames });

export const enterStyle = (frame: number, fps: number, startFrame: number, dist = 32, config = SPRING_IN) => {
  const p = springAt(frame, fps, startFrame, config);
  return {
    opacity: Math.min(1, p * 1.4),
    transform: `translateY(${(1 - p) * dist}px) scale(${0.95 + 0.05 * p})`,
  } as const;
};

export const exitProgress = (frame: number, endFrame: number, len = 8) =>
  Math.max(0, Math.min(1, (endFrame - frame) / len));
