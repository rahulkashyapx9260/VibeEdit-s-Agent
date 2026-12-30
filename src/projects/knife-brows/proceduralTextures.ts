import * as THREE from "three";

/**
 * Deterministic 2D hash + value noise + FBM (Fractal Brownian Motion)
 * used for procedural PBR normal, roughness, AO, and terrain deformation maps.
 */
export function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise(x * freq, y * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

export interface ProceduralPBRSet {
  colorMap: THREE.DataTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
  aoMap: THREE.DataTexture;
  dispose: () => void;
}

/**
 * Generates seamless-friendly procedural PBR maps (Albedo noise, Sobel Normal,
 * Roughness, and Crevice Ambient Occlusion) purely in memory for Three.js.
 */
export function createProceduralAsphaltPBR(
  size = 128,
  repeatX = 2,
  repeatY = 8
): ProceduralPBRSet {
  const heightField = new Float32Array(size * size);
  const colorData = new Uint8Array(size * size * 4);
  const normalData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);
  const aoData = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * 8;
      const v = (y / size) * 8;
      const macro = fbm(u * 0.65, v * 0.65, 3);
      const grit = fbm(u * 4.5, v * 4.5, 3);
      // Subtle longitudinal tire track ruts
      const rutL = Math.exp(-Math.pow((x / size - 0.34) * 14, 2));
      const rutR = Math.exp(-Math.pow((x / size - 0.66) * 14, 2));
      const ruts = (rutL + rutR) * 0.25;

      const h = macro * 0.55 + grit * 0.45 - ruts;
      heightField[y * size + x] = h;

      const idx = (y * size + x) * 4;
      // Albedo: dark slate asphalt with micro-aggregate sparkle
      const base = 36 + Math.round(h * 34);
      colorData[idx] = base;
      colorData[idx + 1] = base + 4;
      colorData[idx + 2] = base + 12;
      colorData[idx + 3] = 255;

      // Roughness: tire tracks & wet puddles are glossier (lower roughness)
      const puddle = macro < 0.38 ? 0.32 : 0.78;
      const rough = Math.max(
        40,
        Math.min(245, Math.round((puddle + grit * 0.22 - ruts * 0.65) * 255))
      );
      roughData[idx] = rough;
      roughData[idx + 1] = rough;
      roughData[idx + 2] = rough;
      roughData[idx + 3] = 255;

      // Ambient Occlusion: crevices & tire ruts darken slightly
      const ao = Math.max(
        105,
        Math.min(255, Math.round((0.68 + h * 0.36 - ruts * 0.35) * 255))
      );
      aoData[idx] = ao;
      aoData[idx + 1] = ao;
      aoData[idx + 2] = ao;
      aoData[idx + 3] = 255;
    }
  }

  // Sobel / central-difference Normal Map from heightfield
  const strength = 3.2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;

      const dx = (heightField[y * size + xp] - heightField[y * size + xm]) * strength;
      const dy = (heightField[yp * size + x] - heightField[ym * size + x]) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);

      const idx = (y * size + x) * 4;
      normalData[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      normalData[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      normalData[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      normalData[idx + 3] = 255;
    }
  }

  const configure = (data: Uint8Array, srgb: boolean) => {
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const colorMap = configure(colorData, true);
  const normalMap = configure(normalData, false);
  const roughnessMap = configure(roughData, false);
  const aoMap = configure(aoData, false);

  return {
    colorMap,
    normalMap,
    roughnessMap,
    aoMap,
    dispose: () => {
      colorMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
      aoMap.dispose();
    },
  };
}

/**
 * Generates brushed metallic normal + roughness maps for the SUV chassis & gold accents.
 */
export function createBrushedMetalMaps(size = 128): {
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
  dispose: () => void;
} {
  const normalData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const streak = fbm((x / size) * 2.5, (y / size) * 28, 3);
      const dx = (fbm(((x + 1) / size) * 2.5, (y / size) * 28, 3) - streak) * 2.0;
      const idx = (y * size + x) * 4;
      normalData[idx] = Math.round(((-dx * 0.5) + 0.5) * 255);
      normalData[idx + 1] = 128;
      normalData[idx + 2] = 248;
      normalData[idx + 3] = 255;

      const r = Math.max(35, Math.min(180, Math.round((0.18 + streak * 0.34) * 255)));
      roughData[idx] = r;
      roughData[idx + 1] = r;
      roughData[idx + 2] = r;
      roughData[idx + 3] = 255;
    }
  }

  const make = (data: Uint8Array) => {
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const normalMap = make(normalData);
  const roughnessMap = make(roughData);
  return {
    normalMap,
    roughnessMap,
    dispose: () => {
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Deterministic terrain elevation sampled for both displaced highway shoulders
 * AND real-time 4-wheel suspension physics under the SUV.
 */
export function sampleRoadBump(x: number, z: number, scrollZ: number): number {
  const wz = z + scrollZ;
  const micro = (fbm(x * 0.45, wz * 0.32, 3) - 0.5) * 0.14;
  const speedBump = Math.pow(Math.max(0, Math.sin(wz * 0.42)), 14) * 0.16;
  return micro + speedBump;
}

export function sampleTerrainHeight(x: number, z: number, scrollZ: number): number {
  const absX = Math.abs(x);
  // Keep inner highway drivable with subtle bumps & wheel-rut deformation
  if (absX < 4.6) {
    const rut =
      (Math.exp(-Math.pow((absX - 1.1) * 2.4, 2)) +
        Math.exp(-Math.pow((absX - 2.9) * 2.8, 2))) *
      -0.06;
    return sampleRoadBump(x, z, scrollZ) + rut;
  }
  // Dramatic FBM mountain ridges rising outside the road shoulders
  const bank = Math.min(1, (absX - 4.6) / 6.5);
  const ridge = fbm(x * 0.22, (z + scrollZ) * 0.18, 4);
  return bank * bank * (0.9 + ridge * 4.8);
}
