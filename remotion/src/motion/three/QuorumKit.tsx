import React, { useMemo } from "react";
import * as THREE from "three";

/** Deterministic PRNG so headless Chromium tabs render identical particles on every frame. */
const mulberry32 = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Soft radial glow texture used by ParticleCloud and GlowHalo (bloom-like look without fragile post-processing). */
const makeGlowTexture = (innerHex: string, outerHex = "rgba(0,0,0,0)") => {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, innerHex);
  g.addColorStop(0.35, innerHex);
  g.addColorStop(1, outerHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
};

/** Quorum-style swirling glowing particle cloud representing an AI role, concept, or data cluster. */
export const ParticleCloud: React.FC<{
  position: [number, number, number];
  color: string;
  frame: number;
  count?: number;
  radius?: number;
  seed?: number;
  scale?: number;
}> = ({ position, color, frame, count = 220, radius = 0.95, seed = 42, scale = 1 }) => {
  const { geometry, glowTex } = useMemo(() => {
    const rng = mulberry32(seed);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = rng();
      const v = rng();
      const theta = u * 2 * Math.PI;
      const phi = Math.acos(2 * v - 1);
      const r = radius * (0.45 + 0.55 * Math.pow(rng(), 0.7));
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.88;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { geometry: geo, glowTex: makeGlowTexture(color) };
  }, [color, count, radius, seed]);

  const rotY = frame * 0.012 + seed * 0.1;
  const rotX = Math.sin(frame * 0.015 + seed) * 0.18;

  return (
    <group position={position} scale={scale}>
      {/* Inner glowing wireframe core */}
      <mesh rotation={[rotX * 1.4, -rotY * 1.3, 0]}>
        <octahedronGeometry args={[radius * 0.34, 0]} />
        <meshStandardMaterial color="#FFFFFF" emissive={color} emissiveIntensity={1.2} wireframe />
      </mesh>
      <mesh>
        <sphereGeometry args={[radius * 0.16, 16, 16]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.95} />
      </mesh>
      {/* Swirling particle shell */}
      <points geometry={geometry} rotation={[rotX, rotY, 0]}>
        <pointsMaterial
          map={glowTex}
          color={color}
          size={radius * 0.18}
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
      {/* Soft halo sprite */}
      <sprite scale={[radius * 2.9, radius * 2.9, 1]}>
        <spriteMaterial map={glowTex} color={color} transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
};

/** Quorum-style translucent 3D glass document / stat sheet with crisp real canvas-rendered text. */
export const GlassSheet: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  subtitle?: string;
  lines: string[];
  accent: string;
  badge?: string;
  width?: number;
  height?: number;
  scale?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  title,
  subtitle,
  lines,
  accent,
  badge,
  width = 1.65,
  height = 2.15,
  scale = 1,
}) => {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 668;
    const ctx = c.getContext("2d")!;

    // Dark translucent glass fill
    const bg = ctx.createLinearGradient(0, 0, 0, c.height);
    bg.addColorStop(0, "rgba(18, 22, 32, 0.94)");
    bg.addColorStop(1, "rgba(10, 12, 18, 0.92)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);

    // Top accent bar
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, c.width, 16);

    // Border glow
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, c.width - 6, c.height - 6);

    // Title
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "800 38px system-ui, sans-serif";
    ctx.fillText(title, 34, 82);

    // Subtitle
    if (subtitle) {
      ctx.fillStyle = "rgba(248, 250, 252, 0.60)";
      ctx.font = "600 22px ui-monospace, monospace";
      ctx.fillText(subtitle, 34, 118);
    }

    // Divider
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.fillRect(34, 146, c.width - 68, 2);

    // Body lines
    let y = 196;
    ctx.font = "600 26px system-ui, sans-serif";
    for (const line of lines) {
      ctx.fillStyle = accent;
      ctx.fillText("▸", 34, y);
      ctx.fillStyle = "rgba(248, 250, 252, 0.90)";
      ctx.fillText(line.slice(0, 28), 64, y);
      y += 58;
    }

    // Status badge footer
    if (badge) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.fillRect(34, c.height - 86, c.width - 68, 52);
      ctx.fillStyle = accent;
      ctx.font = "700 22px ui-monospace, monospace";
      ctx.fillText(badge, 54, c.height - 52);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }, [accent, badge, lines, subtitle, title]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} transparent opacity={0.96} side={THREE.DoubleSide} />
      </mesh>
      {/* Subtle rim edge behind sheet */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[width + 0.08, height + 0.08]} />
        <meshBasicMaterial color={accent} transparent opacity={0.22} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
};

/** Concentric floor radar ring + soft outer glow inspired by Quorum's stage floor. */
export const FloorRing: React.FC<{ y?: number; color?: string; frame?: number }> = ({
  y = -1.65,
  color = "#38BDF8",
  frame = 0,
}) => (
  <group position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <mesh>
      <ringGeometry args={[2.95, 3.01, 96]} />
      <meshBasicMaterial color={color} transparent opacity={0.55} />
    </mesh>
    <mesh>
      <ringGeometry args={[4.55, 4.6, 96]} />
      <meshBasicMaterial color={color} transparent opacity={0.28} />
    </mesh>
    <mesh rotation={[0, 0, frame * 0.004]}>
      <ringGeometry args={[3.72, 3.76, 36]} />
      <meshBasicMaterial color="#5EF0C1" transparent opacity={0.32} />
    </mesh>
    <mesh>
      <circleGeometry args={[3.0, 64]} />
      <meshBasicMaterial color={color} transparent opacity={0.05} />
    </mesh>
  </group>
);
