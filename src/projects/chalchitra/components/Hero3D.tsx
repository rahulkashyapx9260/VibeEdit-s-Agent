import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ASSETS, COLORS, FONTS } from "../config";

interface ErrorBoundaryState {
  hasError: boolean;
}

class ThreeErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Classic obsidian-and-brushed-gold 3D hero reveal driven strictly by useCurrentFrame().
 * No external HDR fetch, no heavy RGB neon lights.
 */
const HeroMonolithScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.9 },
  });

  const rotY = interpolate(intro, [0, 1], [-1.15, 0.18]) + frame * 0.01;
  const rotX = interpolate(intro, [0, 1], [0.28, -0.05]);
  const scale = interpolate(intro, [0, 1], [0.55, 1.0]);

  const particlePositions = useMemo(() => {
    const arr = new Float32Array(54 * 3);
    for (let i = 0; i < 54; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 43758.5453;
      const c = Math.sin(i * 39.425) * 43758.5453;
      arr[i * 3] = (a - Math.floor(a) - 0.5) * 7.2;
      arr[i * 3 + 1] = (b - Math.floor(b) - 0.5) * 10.5;
      arr[i * 3 + 2] = (c - Math.floor(c) - 0.5) * 4.2 - 1.5;
    }
    return arr;
  }, []);

  const orbitTiles = [
    { color: "#B8972F", phase: 0, y: 1.15 },
    { color: "#3A3D45", phase: Math.PI * 0.66, y: -0.35 },
    { color: "#8E2B34", phase: Math.PI * 1.33, y: -1.1 },
  ];

  return (
    <>
      <fogExp2 attach="fog" args={["#0e0f12", 0.09]} />
      <ambientLight intensity={0.85} color="#f5f1e8" />
      <directionalLight position={[4, 6, 5]} intensity={2.0} color="#fff7e6" />
      <pointLight position={[-3.2, 1.8, 3]} intensity={7} color="#d4af37" distance={14} />
      <pointLight position={[3.0, -2.0, 2.5]} intensity={5} color="#a82b36" distance={12} />

      {/* Obsidian & brushed-gold slab */}
      <group rotation={[rotX, rotY, 0]} scale={[scale, scale, scale]}>
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[2.14, 4.14, 0.2]} />
          <meshStandardMaterial
            color="#b8972f"
            metalness={0.88}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[2.0, 4.0, 0.22]} />
          <meshPhysicalMaterial
            color="#15171c"
            metalness={0.7}
            roughness={0.2}
            clearcoat={0.85}
            clearcoatRoughness={0.18}
          />
        </mesh>
        <mesh position={[0, 0.2, 0.2]}>
          <cylinderGeometry args={[0.58, 0.58, 0.06, 40]} />
          <meshStandardMaterial
            color="#1b1d24"
            metalness={0.75}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Restrained orbiting metallic chips */}
      {orbitTiles.map((tile, idx) => {
        const angle = tile.phase + frame * 0.026;
        const radius = 2.08;
        return (
          <mesh
            key={idx}
            position={[
              Math.cos(angle) * radius,
              tile.y + Math.sin(frame * 0.04 + idx) * 0.1,
              Math.sin(angle) * 1.25,
            ]}
            rotation={[0.15, angle + Math.PI / 2, 0]}
          >
            <boxGeometry args={[0.48, 0.3, 0.07]} />
            <meshStandardMaterial
              color={tile.color}
              metalness={0.78}
              roughness={0.28}
            />
          </mesh>
        );
      })}

      {/* Warm subtle filmic dust specks */}
      <points position={[0, frame * 0.008, 0]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#d4af37"
          size={0.07}
          transparent
          opacity={0.48}
          sizeAttenuation
        />
      </points>
    </>
  );
};

const Hero2DFallback: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: 340,
          height: 590,
          borderRadius: 44,
          background: "linear-gradient(155deg, #1B1D24 0%, #101115 100%)",
          border: `3px solid ${COLORS.gold}`,
          boxShadow: "0 28px 80px rgba(0,0,0,0.7)",
          scale: String(interpolate(pop, [0, 1], [0.75, 1])),
        }}
      />
    </AbsoluteFill>
  );
};

export const Hero3DReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const logoPop = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 14, stiffness: 180 },
  });
  const textPop = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 15, stiffness: 200 },
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThreeErrorBoundary fallback={<Hero2DFallback />}>
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ position: [0, 0, 7.2], fov: 42 }}
          dpr={[1, 1.5]}
          style={{ position: "absolute", inset: 0 }}
        >
          <HeroMonolithScene />
        </ThreeCanvas>
      </ThreeErrorBoundary>

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          paddingRight: 108,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 184,
            height: 184,
            borderRadius: 44,
            overflow: "hidden",
            border: `3px solid ${COLORS.gold}`,
            boxShadow: "0 24px 64px rgba(0,0,0,0.75)",
            scale: String(interpolate(logoPop, [0, 1], [0.45, 1])),
            opacity: logoPop,
            marginBottom: 28,
          }}
        >
          <Img
            src={ASSETS.logoChalchitra}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 64,
            fontWeight: 900,
            color: COLORS.ivory,
            textAlign: "center",
            letterSpacing: "-0.02em",
            textShadow: "0 6px 24px rgba(0,0,0,0.85)",
            scale: String(interpolate(textPop, [0, 1], [0.8, 1])),
            opacity: textPop,
            lineHeight: 1.05,
          }}
        >
          EK APP.
          <br />
          <span style={{ color: COLORS.goldAccent }}>SAB FREE.</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
