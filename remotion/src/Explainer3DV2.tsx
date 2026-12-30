import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./motion/theme";
import { FloorRing, GlassSheet, ParticleCloud } from "./motion/three/QuorumKit";

export type Explainer3DV2Props = {
  title?: string;
  subtitle?: string;
};

const SceneV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p0 = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const p1 = spring({ frame: frame - 10, fps, config: { damping: 14, stiffness: 120 } });
  const p2 = spring({ frame: frame - 20, fps, config: { damping: 14, stiffness: 120 } });
  const orbit = interpolate(frame, [0, 180], [-0.22, 0.22]);
  const bob = Math.sin(frame / 16) * 0.08;

  return (
    <>
      <color attach="background" args={["#070A12"]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[5, 8, 6]} intensity={1.8} color="#FFFFFF" />
      <pointLight position={[-4, 3, 4]} intensity={2.2} color="#6FB4FF" />
      <pointLight position={[4, 2, 4]} intensity={2.0} color="#5EF0C1" />

      <group rotation={[0.08, orbit, 0]} position={[0, -0.35, 0]}>
        <FloorRing y={-1.55} color="#38BDF8" frame={frame} />

        {/* Swirling Quorum-style agent light clouds */}
        <ParticleCloud position={[-3.7, 0.35 + bob, -0.4]} color="#FFB36B" frame={frame} seed={11} radius={0.85} scale={Math.max(0.01, p0)} />
        <ParticleCloud position={[0, 1.85 - bob * 0.7, -1.6]} color="#FF5F7E" frame={frame} seed={22} radius={0.65} scale={Math.max(0.01, p2)} />
        <ParticleCloud position={[3.7, 0.35 - bob, -0.4]} color="#5EF0C1" frame={frame} seed={33} radius={0.85} scale={Math.max(0.01, p1)} />

        {/* Floating glass document sheets with real text */}
        <GlassSheet
          position={[-1.85, -0.15 + bob * 0.5, 0.35]}
          rotation={[0, 0.16, 0]}
          title="01 Facts"
          subtitle="RESEARCHER · 2026"
          accent="#FFB36B"
          lines={["24-hr autonomous agents", "€95M deepfake fraud", "$1B privacy settlement", "Summer 2027 GTA Online"]}
          badge="VERIFIED · PASS"
          scale={Math.max(0.01, p0)}
        />
        <GlassSheet
          position={[0, -0.05, 0.6]}
          rotation={[0, 0, 0]}
          title="02 Script"
          subtitle="WRITER · 60 SEC"
          accent="#6FB4FF"
          lines={["0-3s hook: AI keys", "Breakthrough leap", "Bank vault breach", "2027 rules vs scale"]}
          badge="RETENTION · READY"
          scale={Math.max(0.01, p1)}
        />
        <GlassSheet
          position={[1.85, -0.15 - bob * 0.5, 0.35]}
          rotation={[0, -0.16, 0]}
          title="03 Scenes"
          subtitle="3D DIRECTOR"
          accent="#5EF0C1"
          lines={["Particle agent clouds", "Glass text sheets", "Radar floor ring", "VO mastered -14 LUFS"]}
          badge="APPROVED · 0 NOTES"
          scale={Math.max(0.01, p2)}
        />
      </group>
    </>
  );
};

export const Explainer3DV2: React.FC<Explainer3DV2Props> = ({
  title = "Quorum 3D Pipeline",
  subtitle = "Multi-Agent Planning · Particle Clouds · Glass Sheets · Auto QA",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const headP = spring({ frame, fps, config: { damping: 18, stiffness: 150 } });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(1200px 760px at 50% 25%, #122038 0%, #070A12 75%)",
        fontFamily: theme.font,
      }}
    >
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.95, 7.6], fov: 44 }}>
        <SceneV2 />
      </ThreeCanvas>

      <div
        style={{
          position: "absolute",
          top: 52,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          opacity: Math.min(1, headP * 1.4),
          transform: `translateY(${(1 - headP) * -18}px)`,
          pointerEvents: "none",
        }}
      >
        <div style={{ fontFamily: theme.mono, fontSize: 18, fontWeight: 700, letterSpacing: "0.22em", color: "#5EF0C1", textTransform: "uppercase" }}>
          UPGRADED 3D ENGINE // QUORUMKIT
        </div>
        <div style={{ fontSize: 62, fontWeight: 900, letterSpacing: "-0.03em", color: "#F8FAFC" }}>{title}</div>
        <div style={{ fontSize: 26, fontWeight: 500, color: theme.muted }}>{subtitle}</div>
      </div>
    </AbsoluteFill>
  );
};
