import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./motion/theme";

export type Explainer3DProps = {
  title?: string;
  subtitle?: string;
  accent?: string;
};

const NodeBox: React.FC<{
  position: [number, number, number];
  color: string;
  scale: number;
  rotY: number;
}> = ({ position, color, scale, rotY }) => (
  <mesh position={position} scale={scale} rotation={[0.18, rotY, 0]}>
    <boxGeometry args={[1.35, 1.35, 1.35]} />
    <meshStandardMaterial color={color} roughness={0.28} metalness={0.55} emissive={color} emissiveIntensity={0.22} />
  </mesh>
);

const Scene: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p0 = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const p1 = spring({ frame: frame - 14, fps, config: { damping: 14, stiffness: 120 } });
  const p2 = spring({ frame: frame - 28, fps, config: { damping: 14, stiffness: 120 } });
  const orbit = interpolate(frame, [0, 150], [-0.45, 0.45]);
  const floatY = Math.sin(frame / 14) * 0.14;

  return (
    <>
      <color attach="background" args={["#0A0A0C"]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[5, 8, 6]} intensity={2.2} color="#FFFFFF" />
      <pointLight position={[-4, 2, 4]} intensity={1.4} color={accent} />

      <group rotation={[0.25, orbit, 0]} position={[0, floatY - 0.1, 0]}>
        <NodeBox position={[-2.6, 0, 0]} color="#38BDF8" scale={Math.max(0.001, p0)} rotY={frame * 0.015} />
        <NodeBox position={[0, 0.35, 0.25]} color="#818CF8" scale={Math.max(0.001, p1)} rotY={-frame * 0.018} />
        <NodeBox position={[2.6, 0, 0]} color="#22C55E" scale={Math.max(0.001, p2)} rotY={frame * 0.015} />

        {/* Glowing connecting pipes */}
        <mesh position={[-1.3, 0.17, 0.12]} rotation={[0, 0, Math.PI / 2 - 0.14]} scale={[1, Math.max(0.001, p1), 1]}>
          <cylinderGeometry args={[0.07, 0.07, 1.85, 24]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[1.3, 0.17, 0.12]} rotation={[0, 0, Math.PI / 2 + 0.14]} scale={[1, Math.max(0.001, p2), 1]}>
          <cylinderGeometry args={[0.07, 0.07, 1.85, 24]} />
          <meshStandardMaterial color="#818CF8" emissive="#818CF8" emissiveIntensity={0.65} />
        </mesh>

        {/* Subtle floor grid */}
        <gridHelper args={[16, 16, "#27272A", "#18181B"]} position={[0, -1.65, 0]} />
      </group>
    </>
  );
};

export const Explainer3D: React.FC<Explainer3DProps> = ({
  title = "3D Explainer Engine",
  subtitle = "Remotion + Three.js + Blender + Manim Ready",
  accent = "#38BDF8",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const headP = spring({ frame, fps, config: { damping: 18, stiffness: 150 } });

  return (
    <AbsoluteFill style={{ background: "#0A0A0C", fontFamily: theme.font }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 1.6, 7.6], fov: 42 }}>
        <Scene accent={accent} />
      </ThreeCanvas>

      <div
        style={{
          position: "absolute",
          top: 72,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          opacity: Math.min(1, headP * 1.4),
          transform: `translateY(${(1 - headP) * -20}px)`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: theme.mono,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "0.2em",
            color: accent,
            textTransform: "uppercase",
          }}
        >
          Programmatic 3D Pipeline
        </div>
        <div style={{ fontSize: 64, fontWeight: 800, letterSpacing: "-0.03em", color: "#F8FAFC" }}>{title}</div>
        <div style={{ fontSize: 28, fontWeight: 500, color: theme.muted }}>{subtitle}</div>
      </div>
    </AbsoluteFill>
  );
};
