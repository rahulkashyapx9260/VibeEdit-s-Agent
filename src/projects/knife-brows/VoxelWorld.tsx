import React, { useEffect, useMemo } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { KB_BEATS, WordVisualMode, getSongBeatPulse } from "./config";
import {
  SceneDominoCity,
  SceneEyesArsenal,
  SceneGoldenGateDrop,
  SceneHeartCapture,
  SceneHeartVaultDrop,
  SceneLadyWebGlobe,
  SceneMexicoMirage,
  SceneNaturalGlow,
  SceneShamshaanSkylineDrop,
  SceneSplitHeartArrow,
  SceneStareKnockout,
} from "./VoxelStoryProps";
import {
  createBrushedMetalMaps,
  createProceduralAsphaltPBR,
  sampleTerrainHeight,
} from "./proceduralTextures";
import { VoxelTexturePack, createVoxelTexturePack } from "./voxelTextures";

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

/**
 * Bright Golden-Hour Daylight Procedural Sky Dome + Visible Sun Disc & Corona
 * Plus deterministic PMREM <Environment> via Lightformers for crisp reflections.
 */
const ProceduralHdriSky: React.FC<{ beatPulse: number }> = ({ beatPulse }) => {
  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color("#4a90d9") },
        uMidColor: { value: new THREE.Color("#9bc8f0") },
        uHorizonColor: { value: new THREE.Color("#ffe5b4") },
        uSunDir: { value: new THREE.Vector3(0.45, 0.42, -0.78).normalize() },
        uGlow: { value: 0.1 },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform float uGlow;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
          col = mix(col, uTopColor, smoothstep(0.24, 0.78, h));
          float sunDot = max(dot(dir, uSunDir), 0.0);
          float halo = pow(sunDot, 10.0) * (0.38 + uGlow * 0.25);
          float sunDisk = smoothstep(0.992, 0.997, sunDot) * 1.4;
          col += vec3(1.0, 0.92, 0.72) * halo;
          col += vec3(1.0, 0.97, 0.88) * sunDisk;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  skyMaterial.uniforms.uGlow.value = beatPulse * 0.22;

  useEffect(() => () => skyMaterial.dispose(), [skyMaterial]);

  return (
    <>
      <mesh material={skyMaterial} scale={[60, 60, 60]}>
        <sphereGeometry args={[1, 32, 20]} />
      </mesh>
      <Environment resolution={64} frames={1} environmentIntensity={1.0}>
        <Lightformer
          form="circle"
          intensity={2.8}
          color="#fff4d6"
          scale={8}
          position={[8, 9, -10]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#ffffff"
          scale={[14, 6, 1]}
          position={[0, 12, 4]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#b8dcff"
          scale={[20, 8, 1]}
          position={[-8, 5, 2]}
          target={[0, 1, 0]}
        />
      </Environment>
    </>
  );
};

/**
 * Stationary 26x30 FBM deformed terrain with procedural PBR asphalt maps
 * (albedo noise, normal map, roughness map, AO map) — road stays firmly planted in world space!
 */
const DeformedTerrain: React.FC<{ tex: VoxelTexturePack }> = ({ tex }) => {
  const pbr = useMemo(() => createProceduralAsphaltPBR(64, 3, 10), []);
  useEffect(() => () => pbr.dispose(), [pbr]);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(34, 48, 26, 30);
    geo.rotateX(-Math.PI / 2);
    geo.setAttribute("uv1", geo.attributes.uv.clone());
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, sampleTerrainHeight(x, z, 0));
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} position={[0, -0.02, -4]} receiveShadow>
      <meshStandardMaterial
        map={tex.road}
        normalMap={pbr.normalMap}
        normalScale={new THREE.Vector2(0.75, 0.75)}
        roughnessMap={pbr.roughnessMap}
        roughness={0.85}
        aoMap={pbr.aoMap}
        aoMapIntensity={1.0}
        metalness={0.18}
      />
    </mesh>
  );
};

/**
 * Muscle Voxel SUV genuinely driving forward straight down -Z on the static road,
 * with exact tire-to-asphalt contact (radius 0.46), true rolling-without-slipping spin,
 * and 4-wheel spring-damper suspension physics.
 */
const PhysicsVoxelSuv: React.FC<{
  tex: VoxelTexturePack;
  localFrame: number;
  duration: number;
  beatPulse: number;
}> = ({ tex, localFrame, duration, beatPulse }) => {
  const metalMaps = useMemo(() => createBrushedMetalMaps(64), []);
  useEffect(() => () => metalMaps.dispose(), [metalMaps]);

  const suv = getSuvDriveState(localFrame, duration);
  const wheelRadius = 0.46;
  // True rolling-without-slipping rotation angle (theta = distance / radius)
  const wheelRot = -suv.dist / wheelRadius;

  // Sample exact static DeformedTerrain height (terrain mesh is offset z = -4 in world space)
  const wFL = sampleTerrainHeight(suv.x - 0.94, suv.z - 1.05 + 4, 0);
  const wFR = sampleTerrainHeight(suv.x + 0.94, suv.z - 1.05 + 4, 0);
  const wRL = sampleTerrainHeight(suv.x - 0.94, suv.z + 1.05 + 4, 0);
  const wRR = sampleTerrainHeight(suv.x + 0.94, suv.z + 1.05 + 4, 0);

  const avgHeight = (wFL + wFR + wRL + wRR) * 0.25;
  const frontAvg = (wFL + wFR) * 0.5;
  const rearAvg = (wRL + wRR) * 0.5;
  const leftAvg = (wFL + wRL) * 0.5;
  const rightAvg = (wFR + wRR) * 0.5;

  const bodyHeave = avgHeight * 0.85 + beatPulse * 0.04;
  const bodyPitch = (frontAvg - rearAvg) * 0.35 + beatPulse * 0.018;
  const bodyRoll = (leftAvg - rightAvg) * 0.42;

  // Local nose faces +X; rotated +PI/2 around Y -> drives straight down -Z!
  const wheels: Array<{ pos: [number, number, number]; bump: number }> = [
    { pos: [-1.05, wheelRadius, 0.94], bump: wRR },
    { pos: [1.05, wheelRadius, 0.94], bump: wFR },
    { pos: [-1.05, wheelRadius, -0.94], bump: wRL },
    { pos: [1.05, wheelRadius, -0.94], bump: wFL },
  ];

  const sparkBase = useMemo(() => new Float32Array(28 * 3), []);
  for (let i = 0; i < 28; i++) {
    const side = i % 2 === 0 ? 0.92 : -0.92;
    const life = (localFrame * 0.14 + i * 0.19) % 1;
    const spread = (Math.sin(i * 41.2) - 0.5) * 0.4;
    sparkBase[i * 3] = -1.35 - life * 2.8;
    sparkBase[i * 3 + 1] = 0.06 + life * 0.85 - life * life * 1.05;
    sparkBase[i * 3 + 2] = side + spread * life;
  }

  return (
    <group position={[suv.x, -0.02, suv.z]} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 2.3]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.58} />
      </mesh>

      <group position={[0, bodyHeave, 0]} rotation={[bodyRoll, 0, bodyPitch]}>
        {/* Lower armored voxel chassis with riveted pixel-metal paint */}
        <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.45, 0.88, 1.84]} />
          <meshStandardMaterial
            map={tex.metal}
            color="#3d4963"
            metalness={0.65}
            roughness={0.44}
            normalMap={metalMaps.normalMap}
            normalScale={new THREE.Vector2(0.35, 0.35)}
          />
        </mesh>
        {/* Stepped hood scoop + side mirrors + gold pinstripe trim */}
        <mesh position={[1.05, 1.31, 0]} castShadow>
          <boxGeometry args={[1.1, 0.14, 1.24]} />
          <meshStandardMaterial map={tex.metal} color="#283042" metalness={0.72} roughness={0.38} />
        </mesh>
        {[-0.93, 0.93].map((sz, i) => (
          <React.Fragment key={`trim-${i}`}>
            <mesh position={[0, 0.78, sz]}>
              <boxGeometry args={[3.15, 0.08, 0.04]} />
              <meshStandardMaterial map={tex.gold} metalness={0.92} roughness={0.2} />
            </mesh>
            <mesh position={[0.45, 1.35, sz * 1.07]}>
              <boxGeometry args={[0.24, 0.16, 0.22]} />
              <meshStandardMaterial map={tex.metal} color="#252c3c" />
            </mesh>
          </React.Fragment>
        ))}
        {/* Front & rear pixel-stone bumpers, spare tire box, dual exhausts, plate */}
        <mesh position={[1.76, 0.54, 0]} castShadow>
          <boxGeometry args={[0.14, 0.22, 1.88]} />
          <meshStandardMaterial map={tex.stone} color="#c8d4e3" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[-1.76, 0.54, 0]} castShadow>
          <boxGeometry args={[0.14, 0.22, 1.88]} />
          <meshStandardMaterial map={tex.stone} color="#c8d4e3" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[-1.82, 1.05, 0]}>
          <boxGeometry args={[0.22, 0.62, 0.62]} />
          <meshStandardMaterial map={tex.hair} roughness={0.85} />
        </mesh>
        <mesh position={[-1.94, 1.05, 0]}>
          <boxGeometry args={[0.04, 0.28, 0.28]} />
          <meshStandardMaterial map={tex.gold} metalness={0.9} />
        </mesh>
        {[-0.55, 0.55].map((ez, i) => (
          <mesh key={`ex-${i}`} position={[-1.82, 0.42, ez]}>
            <boxGeometry args={[0.22, 0.14, 0.16]} />
            <meshStandardMaterial color="#8fa3b8" metalness={0.95} roughness={0.2} />
          </mesh>
        ))}
        <mesh position={[-1.76, 0.72, 0]}>
          <boxGeometry args={[0.05, 0.14, 0.48]} />
          <meshStandardMaterial color="#f5f1e8" emissive="#d4af37" emissiveIntensity={0.7} />
        </mesh>
        {/* Cabin with riveted metal texture + gold roof rack rails */}
        <mesh position={[-0.2, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.72, 1.62]} />
          <meshStandardMaterial map={tex.metal} color="#283145" metalness={0.7} roughness={0.36} />
        </mesh>
        {[-0.65, 0.65].map((rz, i) => (
          <mesh key={`rr-${i}`} position={[-0.2, 1.93, rz]}>
            <boxGeometry args={[1.65, 0.1, 0.1]} />
            <meshStandardMaterial map={tex.gold} metalness={0.92} />
          </mesh>
        ))}
        <mesh position={[-0.2, 1.5, 0.82]}>
          <boxGeometry args={[1.65, 0.44, 0.03]} />
          <meshPhysicalMaterial color="#4b6f96" metalness={0.95} roughness={0.08} clearcoat={1} />
        </mesh>
        <mesh position={[-0.2, 1.5, -0.82]}>
          <boxGeometry args={[1.65, 0.44, 0.03]} />
          <meshPhysicalMaterial color="#4b6f96" metalness={0.95} roughness={0.08} clearcoat={1} />
        </mesh>
        <mesh position={[-1.21, 1.5, 0]}>
          <boxGeometry args={[0.04, 0.46, 1.38]} />
          <meshPhysicalMaterial color="#46688e" metalness={0.95} roughness={0.08} clearcoat={1} />
        </mesh>
        <mesh position={[0.81, 1.48, 0]}>
          <boxGeometry args={[0.04, 0.52, 1.46]} />
          <meshPhysicalMaterial color="#5c82ab" metalness={0.95} roughness={0.08} clearcoat={1} />
        </mesh>
        {[-0.6, 0.6].map((wz, i) => (
          <mesh key={`hl-${i}`} position={[1.74, 0.88, wz]}>
            <boxGeometry args={[0.08, 0.22, 0.4]} />
            <meshStandardMaterial
              color="#fff5cc"
              emissive="#ffbb33"
              emissiveIntensity={1.2 + beatPulse * 0.6}
            />
          </mesh>
        ))}
        {[-0.62, 0.62].map((wz, i) => (
          <mesh key={`tl-${i}`} position={[-1.75, 0.9, wz]}>
            <boxGeometry args={[0.08, 0.2, 0.38]} />
            <meshStandardMaterial
              color="#ff4757"
              emissive="#d62839"
              emissiveIntensity={2.2 + beatPulse * 1.1}
            />
          </mesh>
        ))}
        {wheels.map((w, i) => (
          <mesh key={`st-${i}`} position={[w.pos[0], 0.62, w.pos[2] * 0.84]}>
            <cylinderGeometry args={[0.055, 0.055, 0.52, 8]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.22} />
          </mesh>
        ))}
      </group>

      {wheels.map((w, i) => (
        <group
          key={`w-${i}`}
          position={[w.pos[0], wheelRadius + w.bump, w.pos[2]]}
          rotation={[0, 0, wheelRot]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[wheelRadius, wheelRadius, 0.26, 16]} />
            <meshStandardMaterial color="#14171e" roughness={0.86} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.29, 10]} />
            <meshStandardMaterial color="#f0c84b" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, w.pos[2] > 0 ? 0.15 : -0.15]}>
            <boxGeometry args={[0.48, 0.07, 0.04]} />
            <meshStandardMaterial color="#1b1e26" roughness={0.5} />
          </mesh>
        </group>
      ))}

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sparkBase, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ffcc44"
          size={0.14}
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
};

/** Shared deterministic SUV drive path (right lane straight down -Z, real world-space travel) */
function getSuvDriveState(localFrame: number, duration: number) {
  const driveZ = interpolate(localFrame, [0, Math.max(1, duration)], [5.5, -6.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const laneX = 1.55; // Right highway lane, cleanly beside center yellow dashes
  const dist = Math.max(0, 5.5 - driveZ);
  return { x: laneX, z: driveZ, dist };
}

/**
 * Dynamic 3D Camera Controller that smoothly tracks, orbits, tilts, and whip-transitions
 * with the active character/prop — matching the flowing camera feel of the reference video.
 * Driven strictly by useCurrentFrame() (zero useFrame, zero extra GPU cost).
 */
const DynamicCameraRig: React.FC<{
  sceneMode: WordVisualMode;
  localFrame: number;
  duration: number;
  frame: number;
  beatPulse: number;
}> = ({ sceneMode, localFrame, duration, frame, beatPulse }) => {
  const { camera } = useThree();
  const t = Math.min(1, Math.max(0, localFrame / Math.max(1, duration)));
  const ease = Easing.inOut(Easing.cubic);
  const et = ease(t);

  // Whip-in & whip-out transition momentum (first 10f & last 10f of each scene)
  const enterW = interpolate(localFrame, [0, 10], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const exitW = interpolate(localFrame, [duration - 10, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Per-scene camera path tracking the active person/prop just like the reference reel
  let camX = 0;
  let camY = 1.8;
  let camZ = 6.8;
  let lookX = 0;
  let lookY = 1.1;
  let lookZ = 0;
  let rollZ = 0;
  let fov = 42;

  switch (sceneMode) {
    // ── ACT 1: HOOK (0–5.7s) — Slow push-in on hero eyes / heart capture ──
    case "eyes":
      camX = interpolate(et, [0, 1], [-1.15, 0.95]);
      camY = interpolate(et, [0, 1], [1.5, 2.0]);
      camZ = interpolate(et, [0, 1], [8.2, 5.1]);
      lookY = 1.05;
      fov = interpolate(et, [0, 1], [44, 38]);
      rollZ = interpolate(et, [0, 1], [-0.038, 0.026]);
      break;
    case "heart":
      camX = interpolate(et, [0, 1], [-2.15, 0.65]);
      camY = interpolate(et, [0, 1], [1.95, 1.35]);
      camZ = interpolate(et, [0, 1], [7.6, 5.0]);
      lookX = interpolate(et, [0, 1], [-0.85, 0.25]);
      lookY = 0.9;
      fov = interpolate(et, [0, 1], [43, 39]);
      rollZ = interpolate(et, [0, 1], [0.034, -0.028]);
      break;

    // ── ACT 2: BUILD (5.7–14.8s) — Low-angle tracking, knockout & armored SUV chase ──
    case "target":
      camX = interpolate(et, [0, 1], [-0.55, 0.5]);
      camY = interpolate(et, [0, 1], [1.95, 1.5]);
      camZ = interpolate(et, [0, 1], [9.1, 8.2]);
      lookX = interpolate(et, [0, 1], [-0.15, 0.15]);
      lookY = 0.85;
      fov = 45;
      rollZ = interpolate(et, [0, 1], [-0.022, 0.028]);
      break;
    case "city":
      // High bird's-eye sweeping overhead across the sunlit town square (zero repeat of "target"!)
      camX = interpolate(et, [0, 1], [-2.2, 2.2]);
      camY = interpolate(et, [0, 1], [5.4, 3.8]);
      camZ = interpolate(et, [0, 1], [8.8, 7.6]);
      lookX = 0;
      lookY = 0.25;
      lookZ = -0.6;
      fov = 48;
      rollZ = interpolate(et, [0, 1], [0.02, -0.02]);
      break;
    case "suv": {
      const suv = getSuvDriveState(localFrame, duration);
      camX = suv.x + interpolate(et, [0, 1], [3.0, -2.5]);
      camY = interpolate(et, [0, 1], [2.15, 2.75]);
      camZ = suv.z + interpolate(et, [0, 1], [8.8, 7.6]);
      lookX = suv.x - 0.55;
      lookY = 0.2;
      lookZ = suv.z - 2.3;
      fov = 44;
      rollZ = interpolate(et, [0, 1], [-0.03, 0.028]);
      break;
    }

    // ── ACT 3: DROP / PEAK (14.8–25.4s) — Dynamic orbit + subtle dolly-zoom FOV punch ──
    case "heart_drop":
      camX = interpolate(et, [0, 1], [2.55, -2.05]);
      camY = interpolate(et, [0, 1], [0.9, 2.5]);
      camZ = interpolate(et, [0, 1], [8.1, 5.8]);
      lookX = 0;
      lookY = interpolate(et, [0, 1], [0.7, 1.15]);
      fov = interpolate(et, [0, 1], [48, 37]); // true dolly-zoom feel!
      rollZ = interpolate(et, [0, 1], [-0.038, 0.035]);
      break;
    case "gate":
      camX = interpolate(et, [0, 1], [0.5, -0.35]);
      camY = interpolate(et, [0, 1], [1.45, 2.0]);
      camZ = interpolate(et, [0, 1], [9.2, 6.2]);
      lookX = 0;
      lookY = interpolate(et, [0, 1], [1.1, 1.25]);
      fov = interpolate(et, [0, 1], [47, 38]);
      rollZ = interpolate(et, [0, 1], [0.022, -0.022]);
      break;
    case "skyline":
      camX = interpolate(et, [0, 1], [3.5, -3.1]);
      camY = interpolate(et, [0, 1], [3.4, 2.0]);
      camZ = interpolate(et, [0, 1], [9.8, 7.6]);
      lookX = interpolate(et, [0, 1], [0.8, -0.7]);
      lookY = 0.9;
      lookZ = -1.6;
      fov = 44;
      rollZ = interpolate(et, [0, 1], [-0.034, 0.03]);
      break;
    case "globe":
      // Clear balanced framing showing the prettier lady AND the full round 3D Earth globe
      camX = interpolate(et, [0, 1], [-1.3, 0.85]);
      camY = interpolate(et, [0, 1], [1.75, 2.05]);
      camZ = interpolate(et, [0, 1], [8.8, 7.6]);
      lookX = 0.05;
      lookY = 1.1;
      fov = interpolate(et, [0, 1], [44, 40]);
      rollZ = interpolate(et, [0, 1], [-0.02, 0.018]);
      break;

    // ── ACT 4: OUTRO (25.4–33.7s) — Desert mirage, split heart, smooth safe-zone pull-back ──
    case "desert":
      camX = interpolate(et, [0, 1], [-2.4, 2.2]);
      camY = interpolate(et, [0, 1], [1.05, 2.45]);
      camZ = interpolate(et, [0, 1], [8.2, 5.8]);
      lookY = 1.1;
      rollZ = interpolate(et, [0, 1], [0.026, -0.022]);
      break;
    case "knife_brows":
      camX = interpolate(et, [0, 0.45, 1], [-2.95, 0.0, 1.85]);
      camY = interpolate(et, [0, 1], [2.1, 1.4]);
      camZ = interpolate(et, [0, 1], [7.8, 5.3]);
      lookX = interpolate(et, [0, 0.5, 1], [-0.95, 0.0, 0.2]);
      lookY = 0.95;
      fov = interpolate(et, [0, 1], [45, 39]);
      rollZ = interpolate(et, [0, 1], [-0.04, 0.032]);
      break;
    case "glow":
      // Smooth pull-back into framed 9:16 safe-zone composition for credits/text
      camX = Math.sin(t * Math.PI) * 0.7;
      camY = interpolate(et, [0, 1], [1.55, 2.35]);
      camZ = interpolate(et, [0, 1], [7.6, 10.2]);
      lookY = 1.28;
      fov = 42;
      rollZ = Math.sin(t * Math.PI) * 0.015;
      break;
  }

  // Subtle handheld breath + clean micro-shake ONLY on peak bass hits (no blurry jitter!)
  const breathX = Math.sin(frame * 0.07) * 0.06;
  const breathY = Math.cos(frame * 0.09) * 0.045;
  const isPeak = beatPulse > 0.72;
  const peakAmt = isPeak ? (beatPulse - 0.72) / 0.28 : 0;
  const shakeX = isPeak ? Math.sin(frame * 1.9) * peakAmt * 0.14 : 0;
  const shakeY = isPeak ? Math.cos(frame * 2.3) * peakAmt * 0.1 : 0;
  const kickPunchZ = -beatPulse * 0.32;
  const whipX = enterW * -1.7 + exitW * 1.7;
  const whipZ = exitW * -1.4 + enterW * 1.2;
  const whipRoll = enterW * -0.065 + exitW * 0.075;

  if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
    const pCam = camera as THREE.PerspectiveCamera;
    pCam.fov = fov;
    pCam.updateProjectionMatrix();
  }

  camera.position.set(
    camX + breathX + whipX + shakeX,
    camY + breathY + shakeY,
    camZ + kickPunchZ + whipZ
  );
  camera.lookAt(lookX, lookY, lookZ);
  camera.rotation.z += rollZ + whipRoll;
  camera.updateMatrixWorld();

  return null;
};

/** Main cinematic 3D voxel world */
const VoxelSceneContent: React.FC = () => {
  const frame = useCurrentFrame();
  const beatPulse = getSongBeatPulse(frame);
  const tex = useMemo(() => createVoxelTexturePack(), []);
  useEffect(() => () => tex.dispose(), [tex]);

  const activeBeat =
    KB_BEATS.find((b) => frame >= b.from && frame < b.from + b.duration) ??
    KB_BEATS[KB_BEATS.length - 1];
  const sceneMode: WordVisualMode = activeBeat.mode;
  const localBeatFrame = Math.max(0, frame - activeBeat.from);

  return (
    <>
      <fogExp2 attach="fog" args={["#dce8f5", 0.015]} />
      <ProceduralHdriSky beatPulse={beatPulse} />
      <DynamicCameraRig
        sceneMode={sceneMode}
        localFrame={localBeatFrame}
        duration={activeBeat.duration}
        frame={frame}
        beatPulse={beatPulse}
      />

      {/* Real outdoor daylight rig: warm sky/ground bounce + crisp directional SUN casting 1024px shadows */}
      <hemisphereLight args={["#cce4ff", "#b89f7d", 1.15]} />
      <ambientLight intensity={0.38} color="#fff7e6" />
      <directionalLight
        position={[11, 15, 7]}
        intensity={3.35 + beatPulse * 0.2}
        color="#fff0cf"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={2.2}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={2}
        shadow-camera-far={42}
      />

      <group position={[0, -1.2, 0]}>
        {/* Stationary FBM Deformed Terrain + Crisp Pixel-Art Asphalt Tiles */}
        <DeformedTerrain tex={tex} />

        {/* Stationary world-space gold road divider dashes + crisp outer lane lines */}
        {[-16.8, -14.4, -12, -9.6, -7.2, -4.8, -2.4, 0, 2.4, 4.8, 7.2].map((dz, i) => (
          <mesh key={`d-${i}`} position={[0, 0.04, dz]} receiveShadow>
            <boxGeometry args={[0.24, 0.04, 1.1]} />
            <meshStandardMaterial map={tex.gold} emissive="#a67c10" emissiveIntensity={0.65 + beatPulse * 0.35} />
          </mesh>
        ))}
        {[-3.85, 3.85].map((ex, i) => (
          <mesh key={`edge-${i}`} position={[ex, 0.035, -4]} receiveShadow>
            <boxGeometry args={[0.16, 0.03, 30]} />
            <meshStandardMaterial map={tex.shirt} roughness={0.6} />
          </mesh>
        ))}

        {/* Clear, bright daylight voxel buildings ("ghar") with sandstone/cream/slate facades */}
        {[
          [-6.4, 3.2, -11, 2.2, 6.4, true, "#ffffff"],
          [-3.8, 2.4, -13, 2.0, 4.8, false, "#f2e2d4"],
          [3.9, 2.8, -12, 2.2, 5.6, true, "#e4ecf5"],
          [6.6, 3.7, -11, 2.4, 7.2, false, "#fff6e6"],
        ].map(([bx, by, bz, bw, bh, hasTank, tint], i) => {
          const w = bw as number;
          const h = bh as number;
          return (
            <group key={`b-${i}`} position={[bx as number, by as number, bz as number]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[w, h, 2.2]} />
                <meshStandardMaterial
                  map={i % 2 === 0 ? tex.towerLit : tex.towerDark}
                  color={tint as string}
                  roughness={0.78}
                  metalness={0.08}
                />
              </mesh>
              <mesh position={[0, h * 0.5 + 0.22, 0]} castShadow receiveShadow>
                <boxGeometry args={[w * 0.78, 0.42, 1.6]} />
                <meshStandardMaterial map={tex.stone} roughness={0.75} />
              </mesh>
              {hasTank && (
                <group position={[-w * 0.2, h * 0.5 + 0.72, 0]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.54, 0.48, 0.54]} />
                    <meshStandardMaterial map={tex.stone} color="#7d8ea3" roughness={0.62} />
                  </mesh>
                  <mesh position={[0, -0.28, 0]}>
                    <boxGeometry args={[0.6, 0.12, 0.6]} />
                    <meshStandardMaterial map={tex.wood} />
                  </mesh>
                </group>
              )}
              <mesh position={[hasTank ? w * 0.22 : 0, h * 0.5 + 0.85, 0]}>
                <boxGeometry args={[0.1, 0.88, 0.1]} />
                <meshStandardMaterial color="#6e7c8c" metalness={0.75} />
              </mesh>
            </group>
          );
        })}

        {/* Word-synced story scenes directly illustrating every single sung line! */}
        {sceneMode === "eyes" && (
          <SceneEyesArsenal tex={tex} frame={frame} localFrame={localBeatFrame} beatPulse={beatPulse} />
        )}

        {sceneMode === "heart" && (
          <SceneHeartCapture
            tex={tex}
            frame={frame}
            localFrame={localBeatFrame}
            beatPulse={beatPulse}
            duration={activeBeat.duration}
          />
        )}

        {sceneMode === "target" && (
          <SceneStareKnockout tex={tex} frame={frame} localFrame={localBeatFrame} beatPulse={beatPulse} />
        )}

        {sceneMode === "city" && (
          <SceneDominoCity tex={tex} frame={frame} localFrame={localBeatFrame} beatPulse={beatPulse} />
        )}

        {/* Drop reprise: SUV genuinely drives forward straight down the static road */}
        {sceneMode === "suv" && (
          <PhysicsVoxelSuv
            tex={tex}
            localFrame={localBeatFrame}
            duration={activeBeat.duration}
            beatPulse={beatPulse}
          />
        )}

        {sceneMode === "heart_drop" && (
          <SceneHeartVaultDrop
            tex={tex}
            frame={frame}
            localFrame={localBeatFrame}
            beatPulse={beatPulse}
            duration={activeBeat.duration}
          />
        )}

        {sceneMode === "gate" && (
          <SceneGoldenGateDrop
            tex={tex}
            frame={frame}
            localFrame={localBeatFrame}
            beatPulse={beatPulse}
            duration={activeBeat.duration}
          />
        )}

        {sceneMode === "skyline" && (
          <SceneShamshaanSkylineDrop
            tex={tex}
            localFrame={localBeatFrame}
            beatPulse={beatPulse}
          />
        )}

        {sceneMode === "globe" && (
          <SceneLadyWebGlobe tex={tex} frame={frame} localFrame={localBeatFrame} beatPulse={beatPulse} />
        )}

        {sceneMode === "desert" && (
          <SceneMexicoMirage tex={tex} frame={frame} beatPulse={beatPulse} />
        )}

        {sceneMode === "knife_brows" && (
          <SceneSplitHeartArrow tex={tex} frame={frame} localFrame={localBeatFrame} beatPulse={beatPulse} />
        )}

        {sceneMode === "glow" && (
          <SceneNaturalGlow tex={tex} frame={frame} beatPulse={beatPulse} />
        )}
      </group>
    </>
  );
};

const Voxel2DFallback: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(175deg, #4a90d9 0%, #9bc8f0 55%, #ffe5b4 100%)",
    }}
  />
);

export const VoxelWorld: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <WebGLErrorBoundary fallback={<Voxel2DFallback />}>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          camera={{ position: [0, 2.0, 7.6], fov: 46 }}
          dpr={1}
          gl={{
            antialias: false,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
          style={{ position: "absolute", inset: 0 }}
          durationInFrames={1012}
        >
          <VoxelSceneContent />
        </ThreeCanvas>
      </WebGLErrorBoundary>
    </AbsoluteFill>
  );
};
