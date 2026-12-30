import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { interpolate } from "remotion";
import * as THREE from "three";
import { VoxelTexturePack } from "./voxelTextures";

/**
 * Dense 17x14 symmetric micro-voxel pixel heart (~50%+ denser than 11x9!).
 * S = glossy top-left specular, H = warm highlight rim, X = core crimson, D = beveled shadow edge
 */
const HEART_17x14: Array<{ x: number; y: number; shade: "S" | "H" | "X" | "D" }> = (() => {
  const rows = [
    "...HHH.....HHH...",
    "..HSSSH...HXXXH..",
    ".HSSXXXH.HXXXXXD.",
    "HSSXXXXXXXXXXXXXD",
    "HSXXXXXXXXXXXXXXD",
    "HXXXXXXXXXXXXXXXD",
    "HXXXXXXXXXXXXXXDD",
    ".XXXXXXXXXXXXXXD.",
    "..XXXXXXXXXXXXD..",
    "...XXXXXXXXXXD...",
    "....XXXXXXXXD....",
    ".....XXXXXXD.....",
    "......XXXXD......",
    ".......XXD.......",
  ];
  const out: Array<{ x: number; y: number; shade: "S" | "H" | "X" | "D" }> = [];
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) {
      const ch = row[rx];
      if (ch === "S" || ch === "H" || ch === "X" || ch === "D") {
        out.push({ x: rx - 8, y: 6.5 - ry, shade: ch });
      }
    }
  });
  return out;
})();

/** Stepped 13x13 pixel-art sun/moon disc + outer pixel corona/rim glow voxels */
const PIXEL_DISC_13: Array<[number, number]> = (() => {
  const out: Array<[number, number]> = [];
  for (let y = -6; y <= 6; y++) {
    for (let x = -6; x <= 6; x++) {
      if (x * x + y * y <= 38) out.push([x, y]);
    }
  }
  return out;
})();

const PIXEL_CORONA_13: Array<[number, number]> = (() => {
  const out: Array<[number, number]> = [];
  for (let y = -7; y <= 7; y++) {
    for (let x = -7; x <= 7; x++) {
      const d2 = x * x + y * y;
      if (d2 > 38 && d2 <= 54) out.push([x, y]);
    }
  }
  return out;
})();

/**
 * Single-draw-call InstancedMesh 17x14 micro-voxel heart.
 * Supports smooth beat breathing + symmetric split for SceneSplitHeartArrow.
 */
const PixelHeart: React.FC<{
  tex: VoxelTexturePack;
  beatPulse: number;
  split?: number;
  cell?: number;
}> = ({ tex, beatPulse, split = 0, cell = 0.175 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(
    () => new THREE.BoxGeometry(cell * 0.96, cell * 0.96, cell * 1.35),
    [cell]
  );
  useEffect(() => () => geo.dispose(), [geo]);

  // Populate matrices & per-pixel bevel/specular colors deterministically
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < HEART_17x14.length; i++) {
      const p = HEART_17x14[i];
      const isLeft = p.x < 0;
      const isCenter = p.x === 0;
      const ox = split === 0 ? 0 : isLeft ? -split : isCenter ? split * 0.45 : split;
      dummy.position.set(p.x * cell + ox, p.y * cell, p.shade === "S" ? cell * 0.08 : 0);
      dummy.rotation.set(0, 0, split === 0 ? 0 : isLeft ? split * 0.12 : -split * 0.12);
      dummy.scale.set(1, 1, p.shade === "D" ? 0.9 : 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      if (p.shade === "S") col.set("#ffffff");
      else if (p.shade === "H") col.set("#ff8095");
      else if (p.shade === "D") col.set("#6e0f1c");
      else col.set("#e02b40");
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [cell, split]);

  return (
    <instancedMesh
      ref={ref}
      args={[geo, undefined, HEART_17x14.length]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        map={tex.crimson}
        color="#ffffff"
        emissive="#8c1422"
        emissiveIntensity={0.28 + beatPulse * 0.52}
        roughness={0.26}
        metalness={0.14}
      />
    </instancedMesh>
  );
};

/** Single-draw-call InstancedMesh stepped 13x13 sun/moon disc with pixel corona rim glow */
const PixelDisc13: React.FC<{
  cell: number;
  topColor: string;
  bottomColor: string;
  coronaColor: string;
  opacity?: number;
  coronaOpacity?: number;
}> = ({ cell, topColor, bottomColor, coronaColor, opacity = 0.9, coronaOpacity = 0.32 }) => {
  const coreRef = useRef<THREE.InstancedMesh>(null);
  const coronaRef = useRef<THREE.InstancedMesh>(null);
  const coreGeo = useMemo(() => new THREE.BoxGeometry(cell * 0.96, cell * 0.96, cell * 0.28), [cell]);
  const coronaGeo = useMemo(() => new THREE.BoxGeometry(cell * 0.92, cell * 0.92, cell * 0.14), [cell]);
  useEffect(
    () => () => {
      coreGeo.dispose();
      coronaGeo.dispose();
    },
    [coreGeo, coronaGeo]
  );

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const cTop = new THREE.Color(topColor);
    const cBot = new THREE.Color(bottomColor);
    if (coreRef.current) {
      PIXEL_DISC_13.forEach(([x, y], i) => {
        dummy.position.set(x * cell, y * cell, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        coreRef.current!.setMatrixAt(i, dummy.matrix);
        const t = Math.max(0, Math.min(1, (y + 6) / 12));
        col.copy(cBot).lerp(cTop, t);
        coreRef.current!.setColorAt(i, col);
      });
      coreRef.current.instanceMatrix.needsUpdate = true;
      if (coreRef.current.instanceColor) coreRef.current.instanceColor.needsUpdate = true;
    }
    if (coronaRef.current) {
      PIXEL_CORONA_13.forEach(([x, y], i) => {
        dummy.position.set(x * cell, y * cell, -cell * 0.2);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        coronaRef.current!.setMatrixAt(i, dummy.matrix);
      });
      coronaRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [cell, topColor, bottomColor]);

  return (
    <group>
      <instancedMesh ref={coreRef} args={[coreGeo, undefined, PIXEL_DISC_13.length]}>
        <meshBasicMaterial transparent opacity={opacity} />
      </instancedMesh>
      <instancedMesh ref={coronaRef} args={[coronaGeo, undefined, PIXEL_CORONA_13.length]}>
        <meshBasicMaterial color={coronaColor} transparent opacity={coronaOpacity} />
      </instancedMesh>
    </group>
  );
};

/**
 * Upgraded detailed voxel hero character:
 * Finer stepped hair crown/bangs, sculpted jaw/beard, structured collar/lapels,
 * pocket square, gold watch, belt buckle & loops, sneaker soles/toe-caps/laces,
 * plus alive idle breathing, slight head turn & micro-blink glint.
 */
export const StoryVoxelHero: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  beatPulse: number;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  reachRightArm?: number;
}> = ({
  tex,
  frame,
  beatPulse,
  position = [0, -0.15, 0],
  rotationY = 0,
  scale = 1,
  reachRightArm = 0,
}) => {
  const breath = Math.sin(frame * 0.08) * 0.04 + beatPulse * 0.045;
  const headYaw = Math.sin(frame * 0.045) * 0.08;
  const isBlink = frame % 96 >= 92;
  const browTilt = 0.24 + beatPulse * 0.05 + (isBlink ? 0.04 : 0);

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[0, rotationY, 0]}
      scale={[scale, scale, scale]}
    >
      <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.15, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.45} />
      </mesh>

      {/* Detailed pixel sneakers (sole, toe-cap, dark upper, lace stripe) + creased trousers */}
      {[-0.36, 0.36].map((lx, i) => (
        <group key={`leg-${i}`} position={[lx, 0, 0]}>
          <mesh position={[0, 0.07, 0.09]} castShadow>
            <boxGeometry args={[0.58, 0.11, 0.72]} />
            <meshStandardMaterial color="#f2eee4" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.15, 0.36]}>
            <boxGeometry args={[0.56, 0.09, 0.18]} />
            <meshStandardMaterial color="#f2eee4" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.22, 0.04]} castShadow>
            <boxGeometry args={[0.56, 0.16, 0.62]} />
            <meshStandardMaterial color="#181d26" roughness={0.68} />
          </mesh>
          {/* Crisp white lace voxels across top of sneaker */}
          {[0.24, 0.32].map((lz, j) => (
            <mesh key={`lc-${j}`} position={[0, 0.31, lz]}>
              <boxGeometry args={[0.28, 0.04, 0.05]} />
              <meshStandardMaterial color="#e8e2d5" />
            </mesh>
          ))}
          <mesh position={[0, 0.58, 0]} castShadow>
            <boxGeometry args={[0.54, 0.6, 0.54]} />
            <meshStandardMaterial map={tex.pants} roughness={0.78} />
          </mesh>
        </group>
      ))}

      {/* Breathing upper torso */}
      <group position={[0, breath, 0]}>
        {/* Belt + gold buckle + side belt loops */}
        <mesh position={[0, 0.88, 0]}>
          <boxGeometry args={[1.42, 0.12, 0.7]} />
          <meshStandardMaterial color="#181412" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.88, 0.36]}>
          <boxGeometry args={[0.28, 0.14, 0.05]} />
          <meshStandardMaterial map={tex.gold} metalness={0.94} roughness={0.16} />
        </mesh>
        {[-0.44, 0.44].map((bx, i) => (
          <mesh key={`bl-${i}`} position={[bx, 0.88, 0.36]}>
            <boxGeometry args={[0.08, 0.16, 0.04]} />
            <meshStandardMaterial color="#2a3242" />
          </mesh>
        ))}

        {/* Tailored suit jacket + structured collar & shoulder pads */}
        <mesh position={[0, 1.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.42, 1.04, 0.68]} />
          <meshStandardMaterial map={tex.suit} roughness={0.56} />
        </mesh>
        <mesh position={[0, 1.97, -0.06]}>
          <boxGeometry args={[0.88, 0.14, 0.58]} />
          <meshStandardMaterial color="#1c222f" roughness={0.52} />
        </mesh>
        {[-0.64, 0.64].map((sx, i) => (
          <mesh key={`pad-${i}`} position={[sx, 1.9, 0]}>
            <boxGeometry args={[0.4, 0.18, 0.72]} />
            <meshStandardMaterial map={tex.suit} roughness={0.54} />
          </mesh>
        ))}

        {/* Pocket square (crisp ivory/gold pixel accent on jacket chest) */}
        <mesh position={[-0.46, 1.66, 0.36]}>
          <boxGeometry args={[0.22, 0.1, 0.05]} />
          <meshStandardMaterial map={tex.shirt} />
        </mesh>
        <mesh position={[-0.46, 1.71, 0.37]}>
          <boxGeometry args={[0.14, 0.06, 0.05]} />
          <meshStandardMaterial map={tex.gold} metalness={0.95} />
        </mesh>

        {/* Left arm + ivory cuff + gold luxury watch */}
        <group position={[-0.96, 1.38, 0]} rotation={[0, 0, 0.08]}>
          <mesh castShadow>
            <boxGeometry args={[0.4, 0.94, 0.5]} />
            <meshStandardMaterial map={tex.suit} roughness={0.62} />
          </mesh>
          <mesh position={[0, -0.45, 0]}>
            <boxGeometry args={[0.38, 0.09, 0.48]} />
            <meshStandardMaterial map={tex.shirt} roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.53, 0]}>
            <boxGeometry args={[0.4, 0.08, 0.48]} />
            <meshStandardMaterial map={tex.gold} metalness={0.95} roughness={0.14} />
          </mesh>
          <mesh position={[0, -0.64, 0]}>
            <boxGeometry args={[0.34, 0.18, 0.42]} />
            <meshStandardMaterial map={tex.skin} roughness={0.6} />
          </mesh>
        </group>

        {/* Right arm (reaches forward in heart-capture scene) */}
        <group position={[0.96, 1.72, 0]} rotation={[-reachRightArm * 1.3, 0, -0.08]}>
          <mesh position={[0, -0.42, 0]} castShadow>
            <boxGeometry args={[0.4, 0.94, 0.5]} />
            <meshStandardMaterial map={tex.suit} roughness={0.62} />
          </mesh>
          <mesh position={[0, -0.89, 0]}>
            <boxGeometry args={[0.38, 0.1, 0.48]} />
            <meshStandardMaterial map={tex.gold} metalness={0.95} roughness={0.16} />
          </mesh>
          <mesh position={[0, -1.03, 0]}>
            <boxGeometry args={[0.34, 0.18, 0.42]} />
            <meshStandardMaterial map={tex.skin} roughness={0.6} />
          </mesh>
        </group>

        {/* Crisp shirt front + angled structured lapels + gold chain */}
        <mesh position={[0, 1.5, 0.35]}>
          <boxGeometry args={[0.48, 0.88, 0.05]} />
          <meshStandardMaterial map={tex.shirt} roughness={0.64} />
        </mesh>
        <mesh position={[-0.3, 1.62, 0.37]} rotation={[0, 0, -0.24]}>
          <boxGeometry args={[0.18, 0.66, 0.06]} />
          <meshStandardMaterial color="#181e2b" roughness={0.48} />
        </mesh>
        <mesh position={[0.3, 1.62, 0.37]} rotation={[0, 0, 0.24]}>
          <boxGeometry args={[0.18, 0.66, 0.06]} />
          <meshStandardMaterial color="#181e2b" roughness={0.48} />
        </mesh>
        <mesh position={[0, 1.78, 0.4]}>
          <boxGeometry args={[0.48, 0.09, 0.05]} />
          <meshStandardMaterial map={tex.gold} metalness={0.95} roughness={0.14} />
        </mesh>

        {/* Head with subtle idle yaw turn */}
        <group position={[0, 2.02, 0]} rotation={[0, headYaw, 0]}>
          <mesh position={[0, 0.46, 0]} castShadow>
            <boxGeometry args={[1.0, 0.98, 0.98]} />
            <meshStandardMaterial map={tex.skin} roughness={0.58} />
          </mesh>
          {[-0.53, 0.53].map((ex, i) => (
            <mesh key={`ear-${i}`} position={[ex, 0.44, 0]}>
              <boxGeometry args={[0.1, 0.24, 0.22]} />
              <meshStandardMaterial map={tex.skin} roughness={0.62} />
            </mesh>
          ))}
          {/* Sharper jaw/beard sculpting: tapered chin beard + side stubble + crisp mustache */}
          <mesh position={[0, 0.06, 0.48]}>
            <boxGeometry args={[0.78, 0.16, 0.1]} />
            <meshStandardMaterial map={tex.hair} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.16, 0.47]}>
            <boxGeometry args={[0.98, 0.16, 0.09]} />
            <meshStandardMaterial map={tex.hair} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.25, 0.52]}>
            <boxGeometry args={[0.54, 0.08, 0.06]} />
            <meshStandardMaterial map={tex.hair} roughness={0.9} />
          </mesh>
          {/* Finer 4-tier stepped hair crown + sideburns + staggered bangs */}
          <mesh position={[0, 0.93, -0.02]} castShadow>
            <boxGeometry args={[1.08, 0.2, 1.06]} />
            <meshStandardMaterial map={tex.hair} roughness={0.84} />
          </mesh>
          <mesh position={[0, 1.08, -0.06]} castShadow>
            <boxGeometry args={[0.92, 0.14, 0.9]} />
            <meshStandardMaterial map={tex.hair} roughness={0.84} />
          </mesh>
          <mesh position={[0, 1.18, -0.1]}>
            <boxGeometry args={[0.66, 0.1, 0.72]} />
            <meshStandardMaterial map={tex.hair} roughness={0.84} />
          </mesh>
          {[-0.34, -0.11, 0.12, 0.34].map((bx, i) => (
            <mesh key={`bang-${i}`} position={[bx, i % 2 === 0 ? 0.85 : 0.82, 0.49]}>
              <boxGeometry args={[0.2, 0.16, 0.13]} />
              <meshStandardMaterial map={tex.hair} roughness={0.84} />
            </mesh>
          ))}
          {[-0.49, 0.49].map((sb, i) => (
            <mesh key={`sb-${i}`} position={[sb, 0.56, 0.38]}>
              <boxGeometry args={[0.08, 0.42, 0.22]} />
              <meshStandardMaterial map={tex.hair} roughness={0.86} />
            </mesh>
          ))}
          {/* Sunglasses with micro-blink specular glint */}
          <mesh position={[-0.24, 0.48, 0.52]}>
            <boxGeometry args={[0.36, 0.22, 0.06]} />
            <meshPhysicalMaterial color="#0e1218" metalness={0.95} roughness={0.08} clearcoat={1} />
          </mesh>
          <mesh position={[0.24, 0.48, 0.52]}>
            <boxGeometry args={[0.36, 0.22, 0.06]} />
            <meshPhysicalMaterial color="#0e1218" metalness={0.95} roughness={0.08} clearcoat={1} />
          </mesh>
          {!isBlink && (
            <>
              <mesh position={[-0.32, 0.52, 0.56]}>
                <boxGeometry args={[0.09, 0.05, 0.02]} />
                <meshBasicMaterial color="#e8eef8" />
              </mesh>
              <mesh position={[0.16, 0.52, 0.56]}>
                <boxGeometry args={[0.09, 0.05, 0.02]} />
                <meshBasicMaterial color="#e8eef8" />
              </mesh>
            </>
          )}
          <mesh position={[0, 0.51, 0.53]}>
            <boxGeometry args={[0.16, 0.06, 0.05]} />
            <meshStandardMaterial map={tex.gold} metalness={0.95} />
          </mesh>
          {/* Razor stepped golden knife brows */}
          <mesh position={[-0.25, 0.68, 0.54]} rotation={[0, 0, -browTilt]}>
            <boxGeometry args={[0.42, 0.09, 0.07]} />
            <meshStandardMaterial map={tex.gold} emissive="#cc8800" emissiveIntensity={0.85 + beatPulse * 0.65} />
          </mesh>
          <mesh position={[0.25, 0.68, 0.54]} rotation={[0, 0, browTilt]}>
            <boxGeometry args={[0.42, 0.09, 0.07]} />
            <meshStandardMaterial map={tex.gold} emissive="#cc8800" emissiveIntensity={0.85 + beatPulse * 0.65} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * Upgraded glamorous voxel lady:
 * Richer 3-tier embroidered crimson-gold gown, layered hair volume & side strands,
 * crisp blush/bindi alignment, stacked twin bangles, 3-spike gem tiara,
 * plus alive idle breathing, slight head turn & periodic micro-blink.
 */
export const StoryVoxelLady: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  beatPulse: number;
  position?: [number, number, number];
  scale?: number;
}> = ({ tex, frame, beatPulse, position = [0, -0.1, 0], scale = 1 }) => {
  const sway = Math.sin(frame * 0.05) * 0.07;
  const breath = Math.sin(frame * 0.075) * 0.035 + beatPulse * 0.03;
  const headYaw = Math.sin(frame * 0.04 + 1.2) * 0.09;
  const isBlink = frame % 88 >= 84;

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[0, sway, 0]}
      scale={[scale, scale, scale]}
    >
      {/* 3-tier flared crimson-gold embroidered gown skirt with front gold panel */}
      <mesh position={[0, 0.24, 0]} castShadow>
        <boxGeometry args={[1.68, 0.44, 0.98]} />
        <meshStandardMaterial map={tex.gown} roughness={0.46} />
      </mesh>
      <mesh position={[0, 0.06, 0.5]}>
        <boxGeometry args={[1.68, 0.09, 0.04]} />
        <meshStandardMaterial map={tex.gold} metalness={0.94} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.66, 0]} castShadow>
        <boxGeometry args={[1.42, 0.46, 0.84]} />
        <meshStandardMaterial map={tex.gown} roughness={0.44} />
      </mesh>
      <mesh position={[0, 1.04, 0]} castShadow>
        <boxGeometry args={[1.22, 0.34, 0.72]} />
        <meshStandardMaterial map={tex.gown} roughness={0.44} />
      </mesh>
      <mesh position={[0, 0.62, 0.44]}>
        <boxGeometry args={[0.24, 0.98, 0.04]} />
        <meshStandardMaterial map={tex.gold} metalness={0.92} roughness={0.24} />
      </mesh>

      {/* Breathing bodice, waist sash, necklace, arms & head */}
      <group position={[0, breath, 0]}>
        <mesh position={[0, 1.24, 0]}>
          <boxGeometry args={[1.34, 0.14, 0.78]} />
          <meshStandardMaterial map={tex.gold} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, 1.24, 0.41]}>
          <boxGeometry args={[0.18, 0.18, 0.06]} />
          <meshStandardMaterial color="#ff5c72" emissive="#c42438" emissiveIntensity={1.2 + beatPulse} />
        </mesh>
        <mesh position={[0, 1.56, 0]} castShadow>
          <boxGeometry args={[1.14, 0.66, 0.66]} />
          <meshStandardMaterial map={tex.gown} roughness={0.48} />
        </mesh>
        <mesh position={[0, 1.82, 0.35]}>
          <boxGeometry args={[0.56, 0.09, 0.05]} />
          <meshStandardMaterial map={tex.gold} metalness={0.95} />
        </mesh>
        <mesh position={[0, 1.72, 0.36]}>
          <boxGeometry args={[0.14, 0.14, 0.05]} />
          <meshStandardMaterial color="#ff7a8a" emissive="#d42b44" emissiveIntensity={0.9} />
        </mesh>

        {/* Arms with stacked twin gold bangles */}
        <group position={[-0.78, 1.48, 0.12]} rotation={[-0.3, 0, 0.16]}>
          <mesh castShadow>
            <boxGeometry args={[0.3, 0.88, 0.32]} />
            <meshStandardMaterial map={tex.skin} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.28, 0]}>
            <boxGeometry args={[0.34, 0.07, 0.36]} />
            <meshStandardMaterial map={tex.gold} metalness={0.95} />
          </mesh>
          <mesh position={[0, -0.37, 0]}>
            <boxGeometry args={[0.34, 0.07, 0.36]} />
            <meshStandardMaterial map={tex.gold} metalness={0.95} />
          </mesh>
        </group>
        <group position={[0.78, 1.48, 0.25]} rotation={[-0.9, 0, -0.16]}>
          <mesh castShadow>
            <boxGeometry args={[0.3, 0.88, 0.32]} />
            <meshStandardMaterial map={tex.skin} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.28, 0]}>
            <boxGeometry args={[0.34, 0.07, 0.36]} />
            <meshStandardMaterial map={tex.gold} metalness={0.95} />
          </mesh>
          <mesh position={[0, -0.37, 0]}>
            <boxGeometry args={[0.34, 0.07, 0.36]} />
            <meshStandardMaterial map={tex.gold} metalness={0.95} />
          </mesh>
        </group>

        {/* Head with subtle turn, micro-blink, layered hair volume, Jhumka earrings, brows, eyeliner & smile */}
        <group position={[0, 1.92, 0]} rotation={[0, headYaw, 0]}>
          <mesh position={[0, 0.46, 0]} castShadow>
            <boxGeometry args={[0.96, 0.96, 0.96]} />
            <meshStandardMaterial map={tex.skin} color="#f5d8c0" roughness={0.52} />
          </mesh>
          {/* Back drape + crown volume */}
          <mesh position={[0, 0.56, -0.26]} castShadow>
            <boxGeometry args={[1.22, 1.32, 0.68]} />
            <meshStandardMaterial map={tex.hair} roughness={0.82} />
          </mesh>
          <mesh position={[0, 1.04, -0.06]}>
            <boxGeometry args={[1.08, 0.2, 0.84]} />
            <meshStandardMaterial map={tex.hair} roughness={0.82} />
          </mesh>
          {[-0.5, 0.5].map((hx, i) => (
            <React.Fragment key={`hs-${i}`}>
              <mesh position={[hx, 0.06, -0.04]}>
                <boxGeometry args={[0.26, 1.02, 0.44]} />
                <meshStandardMaterial map={tex.hair} roughness={0.82} />
              </mesh>
              {/* Dainty dangling gold Jhumka earrings */}
              <mesh position={[hx * 1.06, 0.24, 0.24]}>
                <boxGeometry args={[0.1, 0.14, 0.1]} />
                <meshStandardMaterial map={tex.gold} metalness={0.95} roughness={0.14} />
              </mesh>
              <mesh position={[hx * 1.06, 0.13, 0.24]}>
                <boxGeometry args={[0.14, 0.1, 0.14]} />
                <meshStandardMaterial color="#fff6e0" emissive="#ffcc66" emissiveIntensity={0.3} />
              </mesh>
            </React.Fragment>
          ))}
          <mesh position={[0, 0.9, 0.44]}>
            <boxGeometry args={[1.0, 0.18, 0.18]} />
            <meshStandardMaterial map={tex.hair} roughness={0.82} />
          </mesh>
          {[-0.38, 0.38].map((fx, i) => (
            <mesh key={`hf-${i}`} position={[fx, 0.72, 0.46]}>
              <boxGeometry args={[0.24, 0.24, 0.14]} />
              <meshStandardMaterial map={tex.hair} roughness={0.82} />
            </mesh>
          ))}

          {/* Delicate curved dark eyebrows */}
          <mesh position={[-0.22, 0.62, 0.49]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[0.22, 0.045, 0.04]} />
            <meshStandardMaterial color="#231a18" />
          </mesh>
          <mesh position={[0.22, 0.62, 0.49]} rotation={[0, 0, -0.08]}>
            <boxGeometry args={[0.22, 0.045, 0.04]} />
            <meshStandardMaterial color="#231a18" />
          </mesh>
          {/* Micro-blinking expressive eyes + eyeliner wings + glossy catchlights */}
          <mesh position={[-0.22, 0.47, 0.49]}>
            <boxGeometry args={[0.2, isBlink ? 0.045 : 0.16, 0.05]} />
            <meshStandardMaterial color="#151214" />
          </mesh>
          <mesh position={[0.22, 0.47, 0.49]}>
            <boxGeometry args={[0.2, isBlink ? 0.045 : 0.16, 0.05]} />
            <meshStandardMaterial color="#151214" />
          </mesh>
          <mesh position={[-0.26, 0.55, 0.5]} rotation={[0, 0, 0.14]}>
            <boxGeometry args={[0.25, 0.04, 0.04]} />
            <meshStandardMaterial color="#0f0c0e" />
          </mesh>
          <mesh position={[0.26, 0.55, 0.5]} rotation={[0, 0, -0.14]}>
            <boxGeometry args={[0.25, 0.04, 0.04]} />
            <meshStandardMaterial color="#0f0c0e" />
          </mesh>
          {!isBlink && (
            <>
              <mesh position={[-0.26, 0.51, 0.52]}>
                <boxGeometry args={[0.065, 0.065, 0.02]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0.18, 0.51, 0.52]}>
                <boxGeometry args={[0.065, 0.065, 0.02]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </>
          )}
          {/* Crisp aligned blush, warm smiling rose-pink lips & glowing ruby bindi */}
          <mesh position={[-0.29, 0.32, 0.49]}>
            <boxGeometry args={[0.15, 0.075, 0.04]} />
            <meshStandardMaterial color="#f08996" />
          </mesh>
          <mesh position={[0.29, 0.32, 0.49]}>
            <boxGeometry args={[0.15, 0.075, 0.04]} />
            <meshStandardMaterial color="#f08996" />
          </mesh>
          <mesh position={[0, 0.24, 0.49]}>
            <boxGeometry args={[0.22, 0.07, 0.04]} />
            <meshStandardMaterial color="#d44562" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.27, 0.5]}>
            <boxGeometry args={[0.12, 0.03, 0.03]} />
            <meshStandardMaterial color="#ff9cb0" />
          </mesh>
          <mesh position={[0, 0.67, 0.49]}>
            <boxGeometry args={[0.085, 0.085, 0.04]} />
            <meshStandardMaterial color="#d92b4b" emissive="#c42438" emissiveIntensity={0.8 + beatPulse * 0.5} />
          </mesh>

          {/* Sharper 3-spike stepped tiara with bright highlight gem voxels */}
          <mesh position={[0, 1.0, 0.16]}>
            <boxGeometry args={[0.76, 0.12, 0.16]} />
            <meshStandardMaterial map={tex.gold} metalness={0.95} roughness={0.14} emissive="#aa7700" emissiveIntensity={0.45} />
          </mesh>
          {[-0.24, 0, 0.24].map((tx, i) => (
            <group key={`ts-${i}`} position={[tx, i === 1 ? 1.18 : 1.1, 0.16]}>
              <mesh>
                <boxGeometry args={[0.14, i === 1 ? 0.24 : 0.14, 0.14]} />
                <meshStandardMaterial map={tex.gold} emissive="#aa7700" emissiveIntensity={0.55 + beatPulse * 0.4} />
              </mesh>
              <mesh position={[0, i === 1 ? 0.06 : 0.02, 0.08]}>
                <boxGeometry args={[0.07, 0.07, 0.04]} />
                <meshBasicMaterial color={i === 1 ? "#ff6b81" : "#fff5cc"} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};

/** 1. "Chaali bhar ke naina mein" — Detailed Pixel Eyes + Pistol, Serrated Blade, Grenade, Planked Barrel */
export const SceneEyesArsenal: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  localFrame: number;
  beatPulse: number;
}> = ({ tex, frame, localFrame, beatPulse }) => {
  const browTilt = 0.26 + Math.sin(frame * 0.08) * 0.04 + beatPulse * 0.06;
  const pop = (delay: number) =>
    interpolate(localFrame - delay, [0, 12], [0.01, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <group position={[0, 2.2, 0.2]} scale={[0.68, 0.68, 0.68]}>
      {[-1.35, 1.35].map((ex, i) => (
        <group key={i} position={[ex, 0.45, -0.35]}>
          <mesh castShadow>
            <boxGeometry args={[1.95, 0.86, 0.24]} />
            <meshStandardMaterial map={tex.shirt} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.44, 0.04]}>
            <boxGeometry args={[2.04, 0.14, 0.26]} />
            <meshStandardMaterial map={tex.hair} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.15]}>
            <boxGeometry args={[0.72, 0.66, 0.08]} />
            <meshStandardMaterial map={tex.gold} emissive="#c47a00" emissiveIntensity={0.8 + beatPulse * 1.1} />
          </mesh>
          <mesh position={[0, 0, 0.2]}>
            <boxGeometry args={[0.34, 0.34, 0.05]} />
            <meshStandardMaterial color="#0d0e12" />
          </mesh>
          <mesh position={[-0.1, 0.12, 0.24]}>
            <boxGeometry args={[0.12, 0.12, 0.03]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <group position={[0, 0.78, 0.14]} rotation={[0, 0, i === 0 ? -browTilt : browTilt]}>
            {[-0.72, 0, 0.72].map((bx, j) => (
              <mesh key={j} position={[bx, j === 1 ? 0.06 : 0, 0]}>
                <boxGeometry args={[0.76, 0.2, 0.22]} />
                <meshStandardMaterial map={tex.gold} emissive="#cc8400" emissiveIntensity={0.9 + beatPulse * 0.8} />
              </mesh>
            ))}
          </group>
        </group>
      ))}

      {/* 1) Detailed Voxel Pistol */}
      <group
        position={[-1.55, -0.95 + Math.sin(frame * 0.09) * 0.08, 0.85]}
        rotation={[0.08, 0.32, 0.12]}
        scale={[pop(0), pop(0), pop(0)]}
      >
        <mesh castShadow>
          <boxGeometry args={[1.18, 0.26, 0.22]} />
          <meshStandardMaterial map={tex.metal} metalness={0.86} roughness={0.28} />
        </mesh>
        <mesh position={[0.62, 0.04, 0]}>
          <boxGeometry args={[0.18, 0.16, 0.16]} />
          <meshStandardMaterial map={tex.iron} />
        </mesh>
        <mesh position={[-0.12, -0.19, 0]}>
          <boxGeometry args={[0.36, 0.08, 0.12]} />
          <meshStandardMaterial map={tex.iron} />
        </mesh>
        <mesh position={[-0.38, -0.36, 0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[0.26, 0.56, 0.18]} />
          <meshStandardMaterial map={tex.wood} roughness={0.72} />
        </mesh>
      </group>

      {/* 2) Serrated Voxel Blade with fuller groove, guard & wrapped hilt */}
      <group
        position={[-0.55, -0.95 + Math.cos(frame * 0.1) * 0.08, 0.95]}
        rotation={[0, 0, -0.55]}
        scale={[pop(12), pop(12), pop(12)]}
      >
        <mesh position={[0, 0.36, 0]} castShadow>
          <boxGeometry args={[0.2, 0.78, 0.08]} />
          <meshStandardMaterial map={tex.shirt} metalness={0.94} roughness={0.14} emissive="#9cb4d1" emissiveIntensity={0.35} />
        </mesh>
        {/* Dark fuller groove down blade center */}
        <mesh position={[0, 0.36, 0.045]}>
          <boxGeometry args={[0.05, 0.58, 0.02]} />
          <meshStandardMaterial map={tex.iron} />
        </mesh>
        {/* Serrated spine notches */}
        {[0.12, 0.32, 0.52].map((sy, i) => (
          <mesh key={i} position={[0.11, sy, 0]}>
            <boxGeometry args={[0.08, 0.09, 0.07]} />
            <meshStandardMaterial color="#e5eef9" metalness={0.95} />
          </mesh>
        ))}
        <mesh position={[0, 0.86, 0]}>
          <boxGeometry args={[0.12, 0.24, 0.07]} />
          <meshStandardMaterial color="#eef4ff" metalness={0.95} roughness={0.1} />
        </mesh>
        <mesh position={[0, -0.06, 0]}>
          <boxGeometry args={[0.5, 0.12, 0.16]} />
          <meshStandardMaterial map={tex.gold} metalness={0.92} />
        </mesh>
        <mesh position={[0, -0.34, 0]}>
          <boxGeometry args={[0.16, 0.44, 0.12]} />
          <meshStandardMaterial map={tex.hair} roughness={0.78} />
        </mesh>
        {/* Wrapped hilt bands */}
        {[-0.22, -0.34, -0.46].map((hy, i) => (
          <mesh key={i} position={[0, hy, 0]}>
            <boxGeometry args={[0.19, 0.05, 0.15]} />
            <meshStandardMaterial map={tex.gold} />
          </mesh>
        ))}
      </group>

      {/* 3) Segmented Voxel Grenade with body ridges & crisp pin ring */}
      <group
        position={[0.55, -0.95 + Math.sin(frame * 0.095 + 1) * 0.08, 0.95]}
        rotation={[0.1, frame * 0.05, 0]}
        scale={[pop(24), pop(24), pop(24)]}
      >
        <mesh castShadow>
          <boxGeometry args={[0.54, 0.68, 0.54]} />
          <meshStandardMaterial map={tex.cactus} color="#587046" roughness={0.68} />
        </mesh>
        {[-0.18, 0, 0.18].map((ry, i) => (
          <mesh key={i} position={[0, ry, 0]}>
            <boxGeometry args={[0.6, 0.07, 0.6]} />
            <meshStandardMaterial color="#314128" roughness={0.78} />
          </mesh>
        ))}
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[0.24, 0.18, 0.24]} />
          <meshStandardMaterial map={tex.iron} />
        </mesh>
        {/* Crisp pin pull ring */}
        <mesh position={[0.26, 0.46, 0]}>
          <torusGeometry args={[0.12, 0.032, 6, 12]} />
          <meshStandardMaterial map={tex.gold} metalness={0.95} />
        </mesh>
      </group>

      {/* 4) Planked Wood Barud Barrel with dark forged iron bands & ember spark */}
      <group
        position={[1.55, -0.95 + Math.cos(frame * 0.085) * 0.08, 0.85]}
        rotation={[0.1, -0.25, 0]}
        scale={[pop(36), pop(36), pop(36)]}
      >
        <mesh castShadow>
          <boxGeometry args={[0.68, 0.8, 0.68]} />
          <meshStandardMaterial map={tex.wood} roughness={0.78} />
        </mesh>
        {[-0.26, 0, 0.26].map((by, i) => (
          <mesh key={i} position={[0, by, 0]}>
            <boxGeometry args={[0.74, 0.09, 0.74]} />
            <meshStandardMaterial map={i === 1 ? tex.gold : tex.iron} metalness={0.88} roughness={0.28} />
          </mesh>
        ))}
        <mesh position={[0, 0.54, 0]}>
          <boxGeometry args={[0.18, 0.18, 0.18]} />
          <meshStandardMaterial color="#ffcc00" emissive="#ff9900" emissiveIntensity={2.8 + beatPulse * 1.4} />
        </mesh>
      </group>
    </group>
  );
};

/** 2. "Kare kabje dilaan pe" — Hero capturing 17x14 micro-voxel heart */
export const SceneHeartCapture: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  localFrame: number;
  beatPulse: number;
  duration: number;
}> = ({ tex, frame, localFrame, beatPulse, duration }) => {
  const pull = interpolate(localFrame, [0, duration * 0.65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const heartX = interpolate(pull, [0, 1], [1.65, 0.2]);
  const pulse = 1 + beatPulse * 0.15 + Math.sin(frame * 0.09) * 0.03;

  return (
    <group>
      <StoryVoxelHero
        tex={tex}
        frame={frame}
        beatPulse={beatPulse}
        position={[-1.35, -0.2, 0.2]}
        rotationY={0.48}
        scale={0.95}
        reachRightArm={pull}
      />
      <group position={[heartX, 1.9, 0.9]} scale={[pulse * 0.85, pulse * 0.85, pulse * 0.85]}>
        <PixelHeart tex={tex} beatPulse={beatPulse} cell={0.083} />
      </group>
    </group>
  );
};

/**
 * Articulated voxel human fleeing in panic from Dhanda's gaze —
 * separate pumping legs (with knees & sneakers), flailing arms, neck, hoodie/jacket,
 * startled wide eyes, shouting mouth, sweat drop & stepped hair (never a stiff box!).
 */
const RunningVoxelGuy: React.FC<{
  tex: VoxelTexturePack;
  jacketColor: string;
  runPhase: number;
  panic: number; // 0 = standing, 1 = full sprint/flailing arms
  fallProgress: number; // 0 = upright, 1 = tripped & flat on road
  lookBackYaw?: number;
  scale?: number;
}> = ({
  tex,
  jacketColor,
  runPhase,
  panic,
  fallProgress,
  lookBackYaw = 0,
  scale = 1,
}) => {
  const swing = Math.sin(runPhase) * 0.92 * panic;
  const armWave = Math.sin(runPhase * 1.15) * 0.75 * panic;
  const bodyBounce = Math.abs(Math.cos(runPhase)) * 0.14 * panic * (1 - fallProgress);
  const forwardLean = (0.28 * panic) * (1 - fallProgress);
  const legSpread = fallProgress * 0.35;
  const tumble = fallProgress * (Math.PI / 2.08);

  return (
    <group
      scale={[scale, scale, scale]}
      position={[0, bodyBounce + fallProgress * 0.24, 0]}
      rotation={[forwardLean, 0, -tumble]}
    >
      {/* Left Leg (pivoted at hip, bends cleanly while running & splayed when fallen) */}
      <group position={[-0.17, 0.88, 0]} rotation={[-swing - legSpread, 0, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.26, 0.44, 0.26]} />
          <meshStandardMaterial map={tex.pants} roughness={0.8} />
        </mesh>
        <group position={[0, -0.44, 0]} rotation={[Math.max(0, swing * 0.85), 0, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <boxGeometry args={[0.23, 0.38, 0.24]} />
            <meshStandardMaterial map={tex.pants} roughness={0.82} />
          </mesh>
          <mesh position={[0, -0.41, 0.07]}>
            <boxGeometry args={[0.25, 0.11, 0.36]} />
            <meshStandardMaterial color="#f2eee4" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.35, 0.04]}>
            <boxGeometry args={[0.24, 0.09, 0.3]} />
            <meshStandardMaterial color="#1e2430" />
          </mesh>
        </group>
      </group>

      {/* Right Leg (opposite stride phase) */}
      <group position={[0.17, 0.88, 0]} rotation={[swing + legSpread, 0, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.26, 0.44, 0.26]} />
          <meshStandardMaterial map={tex.pants} roughness={0.8} />
        </mesh>
        <group position={[0, -0.44, 0]} rotation={[Math.max(0, -swing * 0.85), 0, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <boxGeometry args={[0.23, 0.38, 0.24]} />
            <meshStandardMaterial map={tex.pants} roughness={0.82} />
          </mesh>
          <mesh position={[0, -0.41, 0.07]}>
            <boxGeometry args={[0.25, 0.11, 0.36]} />
            <meshStandardMaterial color="#f2eee4" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.35, 0.04]}>
            <boxGeometry args={[0.24, 0.09, 0.3]} />
            <meshStandardMaterial color="#1e2430" />
          </mesh>
        </group>
      </group>

      {/* Pelvis / belt */}
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[0.62, 0.16, 0.34]} />
        <meshStandardMaterial color="#1b1817" roughness={0.7} />
      </mesh>

      {/* Tapered human torso jacket w/ inner shirt stripe & collar */}
      <mesh position={[0, 1.32, 0]} castShadow>
        <boxGeometry args={[0.66, 0.72, 0.38]} />
        <meshStandardMaterial map={tex.bystanderBlue} color={jacketColor} roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.32, 0.2]}>
        <boxGeometry args={[0.16, 0.68, 0.03]} />
        <meshStandardMaterial map={tex.shirt} />
      </mesh>
      <mesh position={[0, 1.66, 0]}>
        <boxGeometry args={[0.42, 0.12, 0.36]} />
        <meshStandardMaterial color="#252c3b" />
      </mesh>

      {/* Left Arm (raised/flailing wildly in terror while fleeing) */}
      <group
        position={[-0.44, 1.6, 0]}
        rotation={[armWave - 0.65 * panic, 0, 0.32 + panic * 0.45 + fallProgress * 0.6]}
      >
        <mesh position={[0, -0.26, 0]} castShadow>
          <boxGeometry args={[0.2, 0.56, 0.22]} />
          <meshStandardMaterial map={tex.bystanderBlue} color={jacketColor} roughness={0.74} />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <boxGeometry args={[0.18, 0.18, 0.18]} />
          <meshStandardMaterial map={tex.skin} roughness={0.62} />
        </mesh>
      </group>

      {/* Right Arm (opposite panic flail) */}
      <group
        position={[0.44, 1.6, 0]}
        rotation={[-armWave - 0.65 * panic, 0, -0.32 - panic * 0.45 - fallProgress * 0.6]}
      >
        <mesh position={[0, -0.26, 0]} castShadow>
          <boxGeometry args={[0.2, 0.56, 0.22]} />
          <meshStandardMaterial map={tex.bystanderBlue} color={jacketColor} roughness={0.74} />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <boxGeometry args={[0.18, 0.18, 0.18]} />
          <meshStandardMaterial map={tex.skin} roughness={0.62} />
        </mesh>
      </group>

      {/* Distinct slender neck connecting torso & head (breaks boxy look!) */}
      <mesh position={[0, 1.78, 0]}>
        <boxGeometry args={[0.24, 0.16, 0.24]} />
        <meshStandardMaterial map={tex.skin} roughness={0.64} />
      </mesh>

      {/* Expressive head glancing back in terror at Dhanda */}
      <group position={[0, 2.15, 0]} rotation={[0, lookBackYaw, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.62, 0.62]} />
          <meshStandardMaterial map={tex.skin} roughness={0.6} />
        </mesh>
        {[-0.34, 0.34].map((ex, i) => (
          <mesh key={`ge-${i}`} position={[ex, 0.0, 0]}>
            <boxGeometry args={[0.08, 0.16, 0.14]} />
            <meshStandardMaterial map={tex.skin} />
          </mesh>
        ))}
        {/* Stepped hair crown + bangs */}
        <mesh position={[0, 0.34, -0.02]}>
          <boxGeometry args={[0.68, 0.16, 0.66]} />
          <meshStandardMaterial map={tex.hair} roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.44, -0.04]}>
          <boxGeometry args={[0.52, 0.1, 0.52]} />
          <meshStandardMaterial map={tex.hair} roughness={0.86} />
        </mesh>
        <mesh position={[-0.14, 0.25, 0.31]}>
          <boxGeometry args={[0.16, 0.12, 0.08]} />
          <meshStandardMaterial map={tex.hair} />
        </mesh>
        <mesh position={[0.16, 0.25, 0.31]}>
          <boxGeometry args={[0.16, 0.12, 0.08]} />
          <meshStandardMaterial map={tex.hair} />
        </mesh>
        {/* Wide startled white eyes + tiny panicked pupils */}
        {[-0.14, 0.14].map((ex, i) => (
          <React.Fragment key={`eye-${i}`}>
            <mesh position={[ex, 0.05, 0.32]}>
              <boxGeometry args={[0.15, 0.15, 0.04]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[ex - 0.03, 0.05, 0.35]}>
              <boxGeometry args={[0.06, 0.06, 0.03]} />
              <meshBasicMaterial color="#111318" />
            </mesh>
          </React.Fragment>
        ))}
        {/* Open shouting O-mouth */}
        <mesh position={[0, -0.16, 0.32]}>
          <boxGeometry args={[0.16, 0.16, 0.04]} />
          <meshBasicMaterial color="#3b161a" />
        </mesh>
        {/* Flying cyan panic sweat drop */}
        {panic > 0.3 && fallProgress < 0.7 && (
          <mesh position={[0.38, 0.22 + Math.sin(runPhase * 2) * 0.06, 0.22]}>
            <boxGeometry args={[0.1, 0.15, 0.08]} />
            <meshBasicMaterial color="#70d6ff" />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** 3. "Bole hauli-hauli, bina goli maare kheeche jaan" — Dhanda stares, guy sprints away & trips! */
export const SceneStareKnockout: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  localFrame: number;
  beatPulse: number;
}> = ({ tex, frame, localFrame, beatPulse }) => {
  const runDist = interpolate(localFrame, [10, 56], [0, 0.95], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panic = interpolate(localFrame, [8, 22], [0.25, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fall = interpolate(localFrame, [38, 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const waveProgress = (localFrame * 0.08) % 1;
  const runPhase = localFrame * 0.58;

  return (
    <group>
      <StoryVoxelHero
        tex={tex}
        frame={frame}
        beatPulse={beatPulse}
        position={[-1.4, -0.18, 0.2]}
        rotationY={0.82}
        scale={0.92}
      />
      <mesh
        position={[-0.65 + waveProgress * 1.9, 2.25, 0.3]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[0.3 + waveProgress * 1.1, 0.3 + waveProgress * 1.1, 1]}
      >
        <torusGeometry args={[0.7, 0.06, 4, 8]} />
        <meshStandardMaterial
          color="#ffcc00"
          emissive="#ffaa00"
          emissiveIntensity={1.8}
          transparent
          opacity={1 - waveProgress}
        />
      </mesh>
      <group
        position={[0.25 + runDist, -0.12, 0.2 - runDist * 0.25]}
        rotation={[0, localFrame < 14 ? -0.95 : 1.15, 0]}
      >
        <RunningVoxelGuy
          tex={tex}
          jacketColor="#4c78a8"
          runPhase={runPhase}
          panic={panic}
          fallProgress={fall}
          lookBackYaw={localFrame < 14 ? 0 : -0.95}
          scale={1.08}
        />
        {localFrame > 50 &&
          [0, 2.1, 4.2].map((a, i) => (
            <mesh
              key={i}
              position={[Math.cos(frame * 0.16 + a) * 0.5, 2.4, Math.sin(frame * 0.16 + a) * 0.5]}
            >
              <boxGeometry args={[0.16, 0.16, 0.16]} />
              <meshStandardMaterial map={tex.gold} emissive="#ffaa00" emissiveIntensity={2.0} />
            </mesh>
          ))}
      </group>
    </group>
  );
};

/** 4. "Chhore zinda laash bane, shehar banya shamshaan" — High-angle sunlit town-square evacuation (zero repeat of w03!) */
export const SceneDominoCity: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  localFrame: number;
  beatPulse: number;
}> = ({ tex, frame, localFrame, beatPulse }) => {
  // 4 townsfolk scattering radially in completely different directions across a wide empty plaza
  const runners = [
    { dx: -1.0, dz: 0.75, yaw: -2.2, fallStart: 20, col: "#4f7eb0", phase: 0 },
    { dx: -0.9, dz: -0.85, yaw: -0.85, fallStart: 32, col: "#8c5aa3", phase: 1.7 },
    { dx: 0.95, dz: -0.8, yaw: 0.9, fallStart: 44, col: "#3d8f7d", phase: 3.1 },
    { dx: 1.05, dz: 0.7, yaw: 2.15, fallStart: 56, col: "#b5564d", phase: 4.5 },
  ];

  return (
    <group>
      {/* Wide sunlit limestone town-square courtyard covering the straight road (completely fresh locale!) */}
      <mesh position={[0, 0.02, -0.5]} receiveShadow>
        <boxGeometry args={[7.4, 0.14, 7.6]} />
        <meshStandardMaterial map={tex.stone} color="#d9d2c3" roughness={0.84} />
      </mesh>
      {/* Center emblem tile marking the empty square */}
      <mesh position={[0, 0.11, -0.5]} receiveShadow>
        <boxGeometry args={[1.5, 0.08, 1.5]} />
        <meshStandardMaterial map={tex.gold} roughness={0.45} />
      </mesh>

      {/* Low terracotta-roof market buildings framing left & right edges */}
      {[-3.9, 3.9].map((hx, i) => (
        <group key={`plz-h-${i}`} position={[hx, 0, -1.6]}>
          <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 2.3, 3.6]} />
            <meshStandardMaterial map={tex.towerLit} color={i === 0 ? "#f7ead6" : "#e3ecf5"} roughness={0.78} />
          </mesh>
          <mesh position={[0, 2.52, 0]} castShadow>
            <boxGeometry args={[2.45, 0.45, 3.85]} />
            <meshStandardMaterial map={tex.wood} color="#c45c3e" roughness={0.72} />
          </mesh>
        </group>
      ))}

      {/* Twin green voxel trees framing the back corners */}
      {[-2.45, 2.45].map((tx, i) => (
        <group key={`tr-${i}`} position={[tx, 0.08, -3.1]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[0.32, 1.1, 0.32]} />
            <meshStandardMaterial map={tex.wood} color="#6b442a" />
          </mesh>
          <mesh position={[0, 1.35, 0]} castShadow>
            <boxGeometry args={[1.25, 0.9, 1.25]} />
            <meshStandardMaterial map={tex.cactus} color="#3c8a47" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.98, 0]} castShadow>
            <boxGeometry args={[0.82, 0.56, 0.82]} />
            <meshStandardMaterial map={tex.cactus} color="#4fa858" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* 4 townsfolk fleeing outward in all directions & collapsing like "zinda laash" */}
      {runners.map((r, i) => {
        const dist = interpolate(localFrame, [0, r.fallStart + 8], [0.25, 1.95], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const fall = interpolate(localFrame - r.fallStart, [0, 16], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const px = r.dx * dist;
        const pz = -0.5 + r.dz * dist;
        return (
          <group key={`run-${i}`}>
            <group position={[px, 0.08, pz]} rotation={[0, r.yaw, 0]}>
              <RunningVoxelGuy
                tex={tex}
                jacketColor={r.col}
                runPhase={localFrame * 0.58 + r.phase}
                panic={1}
                fallProgress={fall}
                lookBackYaw={0}
                scale={0.82}
              />
            </group>
            {/* Dropped pixel briefcase left behind on the plaza */}
            {localFrame > r.fallStart - 6 && (
              <mesh position={[r.dx * 0.72, 0.22, -0.5 + r.dz * 0.72]} rotation={[0, i * 0.9, 0]} castShadow>
                <boxGeometry args={[0.32, 0.22, 0.16]} />
                <meshStandardMaterial map={tex.wood} color="#5c3a21" />
              </mesh>
            )}
            {/* Subtle dust puff when each runner hits the ground */}
            {localFrame > r.fallStart + 10 && localFrame < r.fallStart + 32 && (
              <mesh
                position={[px, 0.45 + (localFrame - r.fallStart - 10) * 0.06, pz]}
                scale={[1 + beatPulse * 0.15, 1 + beatPulse * 0.15, 1]}
              >
                <boxGeometry args={[0.34, 0.22, 0.34]} />
                <meshBasicMaterial
                  color="#fff3d1"
                  transparent
                  opacity={Math.max(0, 1 - (localFrame - r.fallStart - 10) / 22)}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* High sunlit clouds drifting behind the square */}
      {[-2.2, 1.8].map((cx, i) => (
        <mesh
          key={`cl-${i}`}
          position={[cx + Math.sin(frame * 0.015 + i) * 0.4, 4.6 + i * 0.5, -8.5]}
        >
          <boxGeometry args={[2.1, 0.42, 0.7]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
};

/** 5. "Saara jagg liya thug" — Clearer, prettier Lady + real round 3D Earth globe (zero rings) */
export const SceneLadyWebGlobe: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  localFrame: number;
  beatPulse: number;
}> = ({ tex, frame, beatPulse }) => {
  const clouds = [
    { a: 0.4, lat: 0.38, w: 0.56 },
    { a: 2.1, lat: -0.25, w: 0.48 },
    { a: 4.0, lat: 0.16, w: 0.52 },
  ];

  return (
    <group>
      {/* Clearer, slightly larger Lady in hero foreground */}
      <StoryVoxelLady
        tex={tex}
        frame={frame}
        beatPulse={beatPulse}
        position={[-1.08, -0.05, 0.55]}
        scale={0.96}
      />

      {/* True round 3D spinning Earth globe with 23.5° tilt & soft atmospheric aura (zero rings!) */}
      <group position={[1.18, 1.85, -0.2]} rotation={[0.12, 0, -0.22]}>
        <group rotation={[0, frame * 0.035, 0]}>
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[1.22, 32, 24]} />
            <meshStandardMaterial
              map={tex.earth}
              roughness={0.38}
              metalness={0.12}
            />
          </mesh>
          {/* Drifting soft white cloud puffs hugging the globe surface */}
          {clouds.map((c, i) => {
            const ang = c.a + frame * 0.018;
            const r = 1.27;
            const cy = Math.sin(c.lat) * r;
            const ringR = Math.cos(c.lat) * r;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * ringR, cy, Math.sin(ang) * ringR]}
                rotation={[0, -ang, 0]}
              >
                <sphereGeometry args={[c.w * 0.32, 12, 10]} />
                <meshStandardMaterial color="#ffffff" transparent opacity={0.78} roughness={0.95} />
              </mesh>
            );
          })}
        </group>
        {/* Subtle sky-blue outer atmosphere shell (not a ring!) */}
        <mesh>
          <sphereGeometry args={[1.31, 24, 18]} />
          <meshBasicMaterial color="#7cc4ff" transparent opacity={0.16} side={THREE.BackSide} />
        </mesh>
      </group>
    </group>
  );
};

/** 6. "Tera chehra nasha maaf kare Mexico aala" — PIXEL_DISC_13 corona sun, ribbed cacti & voxel bottle */
export const SceneMexicoMirage: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  beatPulse: number;
}> = ({ tex, frame, beatPulse }) => (
  <group position={[0, 1.2, -1.8]}>
    <group position={[0, 2.2, -3.5]} scale={[1 + beatPulse * 0.07, 1 + beatPulse * 0.07, 1]}>
      <PixelDisc13
        cell={0.48}
        topColor="#ffdf6e"
        bottomColor="#ff8b24"
        coronaColor="#ffaa44"
        opacity={0.95}
        coronaOpacity={0.34}
      />
    </group>
    {[-2.3, 2.35].map((cx, i) => (
      <group key={i} position={[cx, -0.2, 0]} scale={[0.92, 0.92 + i * 0.14, 0.92]}>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[0.48, 2.4, 0.48]} />
          <meshStandardMaterial map={tex.cactus} roughness={0.85} />
        </mesh>
        {/* Vertical dark ribbed strips + twin buds */}
        {[-0.14, 0.14].map((rx, j) => (
          <mesh key={j} position={[rx, 1.1, 0.25]}>
            <boxGeometry args={[0.06, 2.2, 0.03]} />
            <meshStandardMaterial color="#1d4d2e" />
          </mesh>
        ))}
        <mesh position={[0, 2.38, 0]}>
          <boxGeometry args={[0.24, 0.18, 0.24]} />
          <meshStandardMaterial color="#ff7a8a" emissive="#d63050" emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[-0.48, 1.3, 0]}>
          <boxGeometry args={[0.48, 0.32, 0.42]} />
          <meshStandardMaterial map={tex.cactus} roughness={0.85} />
        </mesh>
        <mesh position={[-0.64, 1.72, 0]}>
          <boxGeometry args={[0.32, 0.82, 0.42]} />
          <meshStandardMaterial map={tex.cactus} roughness={0.85} />
        </mesh>
        <mesh position={[-0.64, 2.2, 0]}>
          <boxGeometry args={[0.18, 0.14, 0.18]} />
          <meshStandardMaterial color="#ffcc00" />
        </mesh>
        <mesh position={[0.48, 0.95, 0]}>
          <boxGeometry args={[0.48, 0.32, 0.42]} />
          <meshStandardMaterial map={tex.cactus} roughness={0.85} />
        </mesh>
        <mesh position={[0.64, 1.38, 0]}>
          <boxGeometry args={[0.32, 0.8, 0.42]} />
          <meshStandardMaterial map={tex.cactus} roughness={0.85} />
        </mesh>
      </group>
    ))}
    <group position={[0, 1.05 + Math.sin(frame * 0.08) * 0.12, 1.2]} rotation={[0.05, frame * 0.04, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.96, 1.22, 0.72]} />
        <meshStandardMaterial map={tex.gold} color="#d98c2b" emissive="#8a4b06" emissiveIntensity={0.45 + beatPulse * 0.5} roughness={0.22} metalness={0.38} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <boxGeometry args={[0.72, 0.22, 0.56]} />
        <meshStandardMaterial color="#e09a38" roughness={0.24} />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <boxGeometry args={[0.36, 0.42, 0.36]} />
        <meshStandardMaterial color="#e09a38" roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.28, 0]}>
        <boxGeometry args={[0.42, 0.18, 0.42]} />
        <meshStandardMaterial map={tex.wood} />
      </mesh>
      <mesh position={[0, 0.05, 0.38]}>
        <boxGeometry args={[0.72, 0.56, 0.04]} />
        <meshStandardMaterial map={tex.shirt} roughness={0.65} />
      </mesh>
    </group>
  </group>
);

/** 7. "Dil cheer ke gaye hain" — 17x14 instanced heart splitting cleanly as golden arrow slices! */
export const SceneSplitHeartArrow: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  localFrame: number;
  beatPulse: number;
}> = ({ tex, frame, localFrame, beatPulse }) => {
  const split = interpolate(localFrame, [16, 52], [0, 0.52], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arrowX = interpolate(localFrame, [0, 26, 93], [-5.2, 0.0, 5.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <group>
      <group position={[0, 2.35, -0.4]} scale={[0.88, 0.88, 0.88]}>
        <PixelHeart tex={tex} beatPulse={beatPulse} split={split} cell={0.083} />
      </group>
      <StoryVoxelHero tex={tex} frame={frame} beatPulse={beatPulse} position={[0, -0.55, 0.6]} scale={0.68} />
      <group position={[arrowX, 2.35, 1.0]} rotation={[0, 0, -0.06]}>
        <mesh>
          <boxGeometry args={[2.9, 0.14, 0.14]} />
          <meshStandardMaterial map={tex.gold} emissive="#ffaa00" emissiveIntensity={1.6 + beatPulse * 1.2} />
        </mesh>
        <mesh position={[-1.28, 0.16, 0]}>
          <boxGeometry args={[0.42, 0.14, 0.08]} />
          <meshStandardMaterial map={tex.crimson} />
        </mesh>
        <mesh position={[-1.28, -0.16, 0]}>
          <boxGeometry args={[0.42, 0.14, 0.08]} />
          <meshStandardMaterial map={tex.crimson} />
        </mesh>
        <mesh position={[1.52, 0, 0]}>
          <boxGeometry args={[0.28, 0.42, 0.18]} />
          <meshStandardMaterial map={tex.shirt} emissive="#ffcc00" emissiveIntensity={1.2 + beatPulse} />
        </mesh>
        <mesh position={[1.76, 0, 0]}>
          <boxGeometry args={[0.24, 0.24, 0.14]} />
          <meshStandardMaterial color="#f5f1e8" emissive="#ffcc00" emissiveIntensity={1.5 + beatPulse} />
        </mesh>
      </group>
    </group>
  );
};

/** 8. "Beauty natural teri" — Stepped voxel pixel halo + varied-height flower clusters */
export const SceneNaturalGlow: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  beatPulse: number;
}> = ({ tex, frame, beatPulse }) => {
  const s = 1 + Math.sin(frame * 0.08) * 0.05 + beatPulse * 0.12;
  const flowers = [
    { pos: [-2.2, 0.2, -0.5] as [number, number, number], h: 0.78, col: "#ff7a8a" },
    { pos: [-1.55, 0.18, -1.1] as [number, number, number], h: 1.02, col: "#f5f1e8" },
    { pos: [-1.25, 0.15, -0.35] as [number, number, number], h: 0.56, col: "#ffd259" },
    { pos: [1.3, 0.16, -0.45] as [number, number, number], h: 0.62, col: "#ff7a8a" },
    { pos: [1.62, 0.2, -1.15] as [number, number, number], h: 1.08, col: "#f5f1e8" },
    { pos: [2.25, 0.2, -0.55] as [number, number, number], h: 0.84, col: "#ffd259" },
  ];
  const haloAngles = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2);

  return (
    <group>
      <group position={[0, 2.35, -1.6]} scale={[s, s, 1]} rotation={[0, 0, frame * 0.015]}>
        {haloAngles.map((a, i) => (
          <mesh key={i} position={[Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0]}>
            <boxGeometry args={[0.36, 0.36, 0.22]} />
            <meshStandardMaterial
              map={i % 2 === 0 ? tex.gold : tex.shirt}
              emissive="#ffaa00"
              emissiveIntensity={(i % 2 === 0 ? 1.8 : 1.0) + beatPulse * 1.1}
            />
          </mesh>
        ))}
      </group>
      <StoryVoxelLady tex={tex} frame={frame} beatPulse={beatPulse} position={[0, -0.1, 0.25]} scale={1.06} />
      {flowers.map((f, i) => (
        <group key={i} position={f.pos}>
          <mesh position={[0, f.h * 0.5, 0]}>
            <boxGeometry args={[0.09, f.h, 0.09]} />
            <meshStandardMaterial map={tex.cactus} />
          </mesh>
          <mesh position={[0.12, f.h * 0.35, 0]}>
            <boxGeometry args={[0.16, 0.08, 0.08]} />
            <meshStandardMaterial map={tex.cactus} />
          </mesh>
          <mesh position={[0, f.h + 0.06, 0]}>
            <boxGeometry args={[0.18, 0.18, 0.18]} />
            <meshStandardMaterial map={tex.gold} emissive="#cc8800" emissiveIntensity={0.85} />
          </mesh>
          {[[-0.18, 0], [0.18, 0], [0, 0.18], [0, -0.18]].map(([px, py], j) => (
            <mesh key={j} position={[px, f.h + 0.06 + py, 0]}>
              <boxGeometry args={[0.16, 0.16, 0.16]} />
              <meshStandardMaterial color={f.col} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** 9. Drop Peak ("Dilaan pe kabje", 14.8–17.6s) — Golden vault cage slamming, squeezing & padlocking the 17x14 heart (zero rings) */
export const SceneHeartVaultDrop: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  localFrame: number;
  beatPulse: number;
  duration: number;
}> = ({ tex, frame, localFrame, beatPulse, duration }) => {
  // Phase 1: Outer gold pillars slam down & squeeze inward around the heart
  const slam = interpolate(localFrame, [0, Math.max(1, duration * 0.34)], [2.8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const squeeze = interpolate(localFrame, [10, Math.max(11, duration * 0.5)], [1.75, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Phase 2: Vertical golden prison bars drop right across the front & back of the heart
  const barDrop = interpolate(localFrame, [12, Math.max(13, duration * 0.44)], [2.6, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Phase 3: Horizontal clamp bars slide in & heavy golden padlock snaps shut dead-center
  const clampIn = interpolate(localFrame, [24, Math.max(25, duration * 0.56)], [1.9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lockPop = interpolate(localFrame, [Math.max(28, duration * 0.52), Math.max(36, duration * 0.64)], [0.01, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const locked = localFrame >= duration * 0.54;
  const lockFlash = locked
    ? interpolate(localFrame - duration * 0.54, [0, 12], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Captured heart trembles subtly & tightens slightly once caged
  const trembleX = locked ? Math.sin(frame * 1.8) * 0.025 * (1 - lockFlash * 0.5) : 0;
  const beatScale = (locked ? 0.8 : 0.92) + beatPulse * 0.1 + Math.sin(frame * 0.09) * 0.02;

  const pillars: Array<[number, number]> = [
    [-squeeze, -0.58],
    [squeeze, -0.58],
    [-squeeze, 0.88],
    [squeeze, 0.88],
  ];
  const barXs = [-0.54, 0, 0.54];
  const sparks = [
    [-0.7, 0.55],
    [0.72, 0.48],
    [-0.65, -0.5],
    [0.68, -0.45],
    [0, 0.78],
    [0, -0.7],
  ];

  return (
    <group position={[0, -0.05, 0]}>
      {/* Dark stepped marble pedestal */}
      <mesh position={[0, 0.22, 0.15]} receiveShadow castShadow>
        <boxGeometry args={[4.1, 0.44, 2.7]} />
        <meshStandardMaterial map={tex.stone} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.56, 0.15]} receiveShadow castShadow>
        <boxGeometry args={[3.2, 0.26, 2.0]} />
        <meshStandardMaterial map={tex.stone} color="#7d889e" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.72, 0.15]}>
        <boxGeometry args={[2.5, 0.08, 1.6]} />
        <meshStandardMaterial map={tex.gold} metalness={0.95} roughness={0.2} emissive="#996b00" emissiveIntensity={0.45 + beatPulse * 0.45} />
      </mesh>

      {/* Captured 17x14 micro-voxel heart trapped inside the closing golden vault */}
      <group
        position={[trembleX, 1.9 + Math.sin(frame * 0.1) * 0.06, 0.15]}
        rotation={[0, Math.sin(frame * 0.05) * 0.16, 0]}
        scale={[beatScale, beatScale, beatScale]}
      >
        <PixelHeart tex={tex} beatPulse={beatPulse} cell={0.083} />
      </group>

      {/* 4 Gold corner vault pillars slamming down AND squeezing inward */}
      {pillars.map(([px, pz], i) => (
        <group key={`vp-${i}`} position={[px, slam, pz]}>
          <mesh position={[0, 1.85, 0]} castShadow>
            <boxGeometry args={[0.24, 2.5, 0.24]} />
            <meshStandardMaterial
              map={tex.gold}
              metalness={0.92}
              roughness={0.2}
              emissive="#a36c00"
              emissiveIntensity={0.35 + lockFlash * 1.1 + beatPulse * 0.35}
            />
          </mesh>
          <mesh position={[0, 3.15, 0]}>
            <boxGeometry args={[0.38, 0.22, 0.38]} />
            <meshStandardMaterial map={tex.stone} />
          </mesh>
        </group>
      ))}

      {/* Top gold crown frame squeezing inward with the 4 pillars */}
      <group position={[0, 3.1 + slam, 0.15]}>
        <mesh position={[0, 0, -0.73]}>
          <boxGeometry args={[squeeze * 2 + 0.28, 0.2, 0.22]} />
          <meshStandardMaterial map={tex.gold} metalness={0.95} />
        </mesh>
        <mesh position={[0, 0, 0.73]}>
          <boxGeometry args={[squeeze * 2 + 0.28, 0.2, 0.22]} />
          <meshStandardMaterial map={tex.gold} metalness={0.95} />
        </mesh>
        <mesh position={[-squeeze, 0, 0]}>
          <boxGeometry args={[0.22, 0.2, 1.66]} />
          <meshStandardMaterial map={tex.gold} metalness={0.95} />
        </mesh>
        <mesh position={[squeeze, 0, 0]}>
          <boxGeometry args={[0.22, 0.2, 1.66]} />
          <meshStandardMaterial map={tex.gold} metalness={0.95} />
        </mesh>
      </group>

      {/* Vertical golden prison bars dropping right down across front & back of the heart */}
      {barXs.map((bx, i) => (
        <React.Fragment key={`bar-${i}`}>
          <mesh position={[bx, 1.9 + barDrop, 0.88]} castShadow>
            <boxGeometry args={[0.1, 2.38, 0.1]} />
            <meshStandardMaterial
              map={tex.gold}
              metalness={0.95}
              roughness={0.18}
              emissive="#cc8800"
              emissiveIntensity={0.45 + lockFlash * 1.2 + beatPulse * 0.4}
            />
          </mesh>
          <mesh position={[bx, 1.9 + barDrop, -0.58]}>
            <boxGeometry args={[0.1, 2.38, 0.1]} />
            <meshStandardMaterial map={tex.gold} metalness={0.95} roughness={0.2} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Twin horizontal clamp beams sliding in from left & right to seize the cage */}
      {[-1, 1].map((side) => (
        <mesh key={`clamp-${side}`} position={[side * (0.58 + clampIn), 1.9, 0.96]} castShadow>
          <boxGeometry args={[1.16, 0.22, 0.16]} />
          <meshStandardMaterial
            map={tex.gold}
            metalness={0.95}
            roughness={0.18}
            emissive="#ffaa00"
            emissiveIntensity={0.4 + lockFlash * 1.5 + beatPulse * 0.4}
          />
        </mesh>
      ))}

      {/* Chunky 3D golden voxel padlock snapping shut dead-center over the seized heart */}
      <group position={[0, 1.9, 1.09]} scale={[lockPop, lockPop, lockPop]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.48, 0.2]} />
          <meshStandardMaterial
            map={tex.gold}
            metalness={0.95}
            roughness={0.16}
            emissive="#ffaa00"
            emissiveIntensity={0.6 + lockFlash * 1.6 + beatPulse * 0.5}
          />
        </mesh>
        {/* Padlock shackle */}
        <mesh position={[-0.14, 0.34, 0]}>
          <boxGeometry args={[0.1, 0.24, 0.1]} />
          <meshStandardMaterial map={tex.iron} metalness={0.9} />
        </mesh>
        <mesh position={[0.14, 0.34, 0]}>
          <boxGeometry args={[0.1, 0.24, 0.1]} />
          <meshStandardMaterial map={tex.iron} metalness={0.9} />
        </mesh>
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.38, 0.1, 0.1]} />
          <meshStandardMaterial map={tex.iron} metalness={0.9} />
        </mesh>
        {/* Dark keyhole */}
        <mesh position={[0, -0.02, 0.11]}>
          <boxGeometry args={[0.1, 0.18, 0.03]} />
          <meshBasicMaterial color="#18120c" />
        </mesh>
      </group>

      {/* Golden capture-impact sparks bursting outward the moment the padlock slams shut */}
      {lockFlash > 0.02 &&
        sparks.map(([sx, sy], i) => {
          const dist = 1 - lockFlash;
          return (
            <mesh
              key={`sp-${i}`}
              position={[sx * (0.4 + dist * 1.6), 1.9 + sy * (0.4 + dist * 1.5), 1.1]}
              scale={[lockFlash, lockFlash, lockFlash]}
            >
              <boxGeometry args={[0.16, 0.16, 0.16]} />
              <meshBasicMaterial color="#ffe066" transparent opacity={lockFlash} />
            </mesh>
          );
        })}
    </group>
  );
};

/** 10. Drop Peak ("Bina goli kheeche jaan", 17.6–20.4s) — Ornate pixel obsidian-gold gate + hero silhouette */
export const SceneGoldenGateDrop: React.FC<{
  tex: VoxelTexturePack;
  frame: number;
  localFrame: number;
  beatPulse: number;
  duration: number;
}> = ({ tex, frame, localFrame, beatPulse, duration }) => {
  const open = interpolate(localFrame, [0, Math.max(1, duration * 0.6)], [0.2, 1.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const wisps = [
    { startX: -3.2, y: 2.35, z: 1.9, phase: 0 },
    { startX: 3.1, y: 2.05, z: 1.7, phase: 0.35 },
    { startX: -2.6, y: 1.55, z: 2.3, phase: 0.65 },
    { startX: 2.7, y: 2.65, z: 2.1, phase: 0.85 },
  ];

  return (
    <group position={[0, -0.1, 0]}>
      {[-1, 1].map((side) => (
        <group key={`gate-${side}`} position={[side * (1.25 + open), 0, -0.45]}>
          <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 4.6, 0.44]} />
            <meshStandardMaterial map={tex.obsidian} roughness={0.5} metalness={0.55} />
          </mesh>
          <mesh position={[-side * 0.72, 2.3, 0.24]}>
            <boxGeometry args={[0.14, 4.2, 0.08]} />
            <meshStandardMaterial map={tex.gold} emissive="#aa7700" emissiveIntensity={1.1 + beatPulse * 0.7} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 4.65, -0.45]} castShadow>
        <boxGeometry args={[6.8, 0.46, 0.66]} />
        <meshStandardMaterial map={tex.stone} roughness={0.55} />
      </mesh>
      <mesh position={[0, 4.44, -0.12]}>
        <boxGeometry args={[5.8, 0.14, 0.1]} />
        <meshStandardMaterial map={tex.gold} emissive="#ffaa00" emissiveIntensity={1.6 + beatPulse * 0.9} />
      </mesh>

      <StoryVoxelHero tex={tex} frame={frame} beatPulse={beatPulse} position={[0, -0.05, 0.15]} rotationY={0} scale={1.06} />

      {[-0.92, 0.92].map((ang, i) => (
        <group key={`xb-${i}`} position={[0, 1.95, -0.95]} rotation={[0, 0, ang]}>
          <mesh>
            <boxGeometry args={[0.18, 2.85, 0.1]} />
            <meshStandardMaterial map={tex.shirt} emissive="#ffcc00" emissiveIntensity={0.45 + beatPulse * 0.45} metalness={0.95} />
          </mesh>
          <mesh position={[0, 0, 0.055]}>
            <boxGeometry args={[0.05, 2.2, 0.02]} />
            <meshStandardMaterial map={tex.iron} />
          </mesh>
          <mesh position={[0, -1.0, 0]}>
            <boxGeometry args={[0.64, 0.14, 0.16]} />
            <meshStandardMaterial map={tex.gold} metalness={0.95} />
          </mesh>
        </group>
      ))}

      {wisps.map((w, i) => {
        const p = (localFrame * 0.032 + w.phase) % 1;
        const wx = w.startX * (1 - p);
        const wz = w.z * (1 - p) + 0.35;
        const wy = w.y + Math.sin(frame * 0.12 + i) * 0.18;
        return (
          <mesh key={`ws-${i}`} position={[wx, wy, wz]} scale={[1 - p * 0.45, 1 - p * 0.45, 1 - p * 0.45]}>
            <boxGeometry args={[0.26, 0.26, 0.26]} />
            <meshStandardMaterial
              color="#dceeff"
              emissive="#7db8ff"
              emissiveIntensity={1.9 + beatPulse * 0.9}
              transparent
              opacity={Math.sin(p * Math.PI)}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/** 11. Drop Peak ("Shehar shamshaan", 20.4–22.5s) — Layered skyline w/ water tanks, PIXEL_DISC_13 moon & monoliths */
export const SceneShamshaanSkylineDrop: React.FC<{
  tex: VoxelTexturePack;
  localFrame: number;
  beatPulse: number;
}> = ({ tex, localFrame, beatPulse }) => {
  const towers = [
    { x: -2.8, z: -2.4, w: 1.18, h: 3.4, dieAt: 6, tank: true },
    { x: -1.45, z: -1.5, w: 1.08, h: 4.3, dieAt: 16, tank: false },
    { x: 0.0, z: -2.9, w: 1.38, h: 5.1, dieAt: 28, tank: true },
    { x: 1.45, z: -1.6, w: 1.08, h: 3.8, dieAt: 38, tank: false },
    { x: 2.85, z: -2.5, w: 1.22, h: 3.2, dieAt: 48, tank: true },
  ];
  const monoliths = [
    [-2.0, 0.85],
    [-0.75, 1.35],
    [0.75, 1.25],
    [2.05, 0.8],
  ];

  return (
    <group>
      {/* Crisp stepped daylight sun disc behind the city buildings */}
      <group position={[0, 4.4, -7.2]} scale={[1 + beatPulse * 0.04, 1 + beatPulse * 0.04, 1]}>
        <PixelDisc13
          cell={0.34}
          topColor="#fff6d1"
          bottomColor="#ffbe5c"
          coronaColor="#ffe2a3"
          opacity={0.94}
          coronaOpacity={0.34}
        />
      </group>

      {/* Clear bright daylight buildings ("ghar") with crisp shadows, parapets & water tanks */}
      {towers.map((t, i) => {
        const isShaded = localFrame >= t.dieAt;
        return (
          <group key={`tw-${i}`} position={[t.x, t.h * 0.5, t.z]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[t.w, t.h, 1.1]} />
              <meshStandardMaterial
                map={isShaded ? tex.towerDark : tex.towerLit}
                color={isShaded ? "#cad5e3" : "#fff8eb"}
                roughness={0.78}
                metalness={0.08}
              />
            </mesh>
            <mesh position={[0, t.h * 0.5 + 0.16, 0]} castShadow receiveShadow>
              <boxGeometry args={[t.w * 0.78, 0.32, 0.84]} />
              <meshStandardMaterial map={tex.stone} roughness={0.75} />
            </mesh>
            {t.tank && (
              <group position={[-t.w * 0.18, t.h * 0.5 + 0.56, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.38, 0.34, 0.38]} />
                  <meshStandardMaterial map={tex.stone} color="#7d8ea3" roughness={0.62} />
                </mesh>
                <mesh position={[0, -0.22, 0]}>
                  <boxGeometry args={[0.42, 0.1, 0.42]} />
                  <meshStandardMaterial map={tex.wood} />
                </mesh>
              </group>
            )}
            <mesh position={[t.tank ? t.w * 0.22 : 0, t.h * 0.5 + 0.64, 0]}>
              <boxGeometry args={[0.09, 0.72, 0.09]} />
              <meshStandardMaterial color="#6e7c8c" metalness={0.75} />
            </mesh>
          </group>
        );
      })}

      {/* Clean beveled limestone monoliths */}
      {monoliths.map(([mx, mz], i) => (
        <group key={`mn-${i}`} position={[mx, 0, mz]}>
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.76, 0.22, 0.44]} />
            <meshStandardMaterial map={tex.stone} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.56, 0.82, 0.28]} />
            <meshStandardMaterial map={tex.stone} roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.08, 0]} castShadow>
            <boxGeometry args={[0.42, 0.14, 0.24]} />
            <meshStandardMaterial map={tex.stone} color="#c4ccd6" roughness={0.76} />
          </mesh>
          <mesh position={[0, 1.19, 0]}>
            <boxGeometry args={[0.28, 0.1, 0.18]} />
            <meshStandardMaterial map={tex.stone} color="#d6dde6" roughness={0.72} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
