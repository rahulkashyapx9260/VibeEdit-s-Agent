import * as THREE from "three";

/** Deterministic integer hash (0..1) for crisp repeatable pixel art textures */
function phash(x: number, y: number, seed = 1): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const v = parseInt(h, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

/** Build a razor-sharp pixel-art THREE.DataTexture with NearestFilter (zero blur) */
function makePixelTex(
  w: number,
  h: number,
  painter: (x: number, y: number) => [number, number, number, number?],
  repeatX = 1,
  repeatY = 1,
  srgb = true
): THREE.DataTexture {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Flip Y so row 0 in painter is the TOP of the texture in Three.js UV space
      const ty = h - 1 - y;
      const [r, g, b, a = 255] = painter(x, ty);
      const idx = (y * w + x) * 4;
      data[idx] = clampByte(r);
      data[idx + 1] = clampByte(g);
      data[idx + 2] = clampByte(b);
      data[idx + 3] = clampByte(a);
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Subtle shaded voxel-block grid helper: darkens outer bevel pixels + subtle pixel noise */
function shadeBlockPixel(
  baseHex: string,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  noiseAmt = 14,
  bevel = true
): [number, number, number] {
  const [br, bg, bb] = hexToRgb(baseHex);
  const n = (phash(x, y, seed) - 0.5) * noiseAmt * 2;
  let edge = 0;
  if (bevel) {
    if (x === 0 || y === h - 1) edge = -22;
    else if (x === w - 1 || y === 0) edge = 14;
  }
  return [br + n + edge, bg + n + edge, bb + n + edge];
}

export interface VoxelTexturePack {
  skin: THREE.DataTexture;
  hair: THREE.DataTexture;
  suit: THREE.DataTexture;
  shirt: THREE.DataTexture;
  pants: THREE.DataTexture;
  gown: THREE.DataTexture;
  gold: THREE.DataTexture;
  stone: THREE.DataTexture;
  obsidian: THREE.DataTexture;
  metal: THREE.DataTexture;
  iron: THREE.DataTexture;
  cactus: THREE.DataTexture;
  earth: THREE.DataTexture;
  wood: THREE.DataTexture;
  towerLit: THREE.DataTexture;
  towerDark: THREE.DataTexture;
  road: THREE.DataTexture;
  crimson: THREE.DataTexture;
  bystanderBlue: THREE.DataTexture;
  dispose: () => void;
}

/**
 * Generates a full cohesive pack of crisp 16x16 / 32x32 / 48x24 NearestFilter pixel-art voxel textures.
 * Zero blur, zero extra polygon overhead — sharp micro-voxel surface detail everywhere.
 */
export function createVoxelTexturePack(): VoxelTexturePack {
  // Skin with warm subtle pixel dithering + cheek highlights
  const skin = makePixelTex(16, 16, (x, y) =>
    shadeBlockPixel("#dca882", x, y, 16, 16, 1, 9, true)
  );

  // Dark hair with streaked vertical voxel highlights
  const hair = makePixelTex(16, 16, (x, y) => {
    const streak = x % 3 === 1 ? 16 : x % 4 === 0 ? -9 : 0;
    const [r, g, b] = shadeBlockPixel("#1b1a22", x, y, 16, 16, 2, 9, false);
    return [r + streak, g + streak, b + streak];
  });

  // Tailored charcoal suit fabric with micro-pixel weave & lapel seams
  const suit = makePixelTex(16, 16, (x, y) => {
    const weave = (x + y) % 2 === 0 ? 5 : -5;
    const seam = x === 0 || x === 15 ? -22 : 0;
    const [r, g, b] = shadeBlockPixel("#2a3242", x, y, 16, 16, 3, 8, true);
    return [r + weave + seam, g + weave + seam, b + weave + seam];
  });

  // Crisp ivory shirt with center placket + button pixels
  const shirt = makePixelTex(16, 16, (x, y) => {
    const placket = x === 7 || x === 8 ? -14 : 0;
    const btn = (x === 7 || x === 8) && y % 4 === 2 ? -58 : 0;
    const [r, g, b] = shadeBlockPixel("#efe8da", x, y, 16, 16, 4, 6, true);
    return [r + placket + btn, g + placket + btn, b + placket + btn];
  });

  // Tailored dark trousers with crisp vertical center crease & subtle denim grain
  const pants = makePixelTex(16, 16, (x, y) => {
    const [r, g, b] = shadeBlockPixel("#1d2434", x, y, 16, 16, 5, 10, true);
    const crease = x === 7 || x === 8 ? 16 : x === 6 || x === 9 ? 6 : 0;
    const knee = y >= 5 && y <= 8 && x >= 3 && x <= 12 ? 8 : 0;
    return [r + crease + knee, g + crease + knee, b + crease + knee];
  });

  // Royal crimson gown with richer gold embroidery border, hem scallops & diamond motifs
  const gown = makePixelTex(16, 16, (x, y) => {
    const hemTrim = y === 14 || y === 13 || (y === 12 && x % 2 === 0);
    const topTrim = y === 1 || (y === 2 && x % 4 === 2);
    const diamond =
      (y >= 4 && y <= 10) &&
      ((x + y) % 6 === 0 && Math.abs((x % 6) - 3) <= 1);
    if (hemTrim || topTrim || diamond) {
      const hi = y === 13 ? 24 : 0;
      const [r, g, b] = shadeBlockPixel("#f7c934", x, y, 16, 16, 6, 10, false);
      return [r + hi, g + hi, b + hi];
    }
    const fold = x % 4 === 0 ? -20 : x % 4 === 2 ? 12 : 0;
    const [r, g, b] = shadeBlockPixel("#b32438", x, y, 16, 16, 7, 10, false);
    return [r + fold, g + fold, b + fold];
  });

  // Carved voxel gold plate (beveled 8x8 tile grid + bright specular corner)
  const gold = makePixelTex(16, 16, (x, y) => {
    const lx = x % 8;
    const ly = y % 8;
    const spec = lx === 1 && ly === 1 ? 48 : 0;
    const groove = lx === 0 || ly === 0 ? -40 : lx === 7 || ly === 7 ? 18 : 0;
    const [r, g, b] = shadeBlockPixel("#f0c238", x, y, 16, 16, 8, 12, false);
    return [r + groove + spec, g + groove + spec, b + groove + spec];
  });

  // Sharp beveled bright limestone masonry (monoliths, plinths, parapets)
  const stone = makePixelTex(16, 16, (x, y) => {
    const row = Math.floor(y / 4);
    const ox = (x + (row % 2) * 4) % 8;
    const oy = y % 4;
    const mortar = ox === 0 || oy === 0 ? -32 : 0;
    const topBevel = oy === 1 && ox > 0 ? 18 : ox === 7 ? -10 : 0;
    const speck = phash(x, y, 9) > 0.86 ? 20 : phash(x, y, 10) < 0.1 ? -16 : 0;
    const [r, g, b] = shadeBlockPixel("#a6aeb8", x, y, 16, 16, 11, 10, false);
    return [r + mortar + topBevel + speck, g + mortar + topBevel + speck, b + mortar + topBevel + speck];
  });

  // Ornate obsidian gate panels with recessed gold pixel border & runes
  const obsidian = makePixelTex(16, 16, (x, y) => {
    const border = x === 1 || x === 14 || y === 1 || y === 14;
    const inner = x === 3 || x === 12 || y === 3 || y === 12;
    const rune = (x === 7 || x === 8) && (y >= 5 && y <= 10) && y % 2 === 1;
    if (border) return shadeBlockPixel("#d9a92a", x, y, 16, 16, 12, 10, false);
    if (rune) return [255, 208, 72];
    if (inner) return shadeBlockPixel("#3c4660", x, y, 16, 16, 13, 8, false);
    return shadeBlockPixel("#141a26", x, y, 16, 16, 14, 11, true);
  });

  // Riveted voxel brushed metal (SUV body, weapon slides, armor)
  const metal = makePixelTex(16, 16, (x, y) => {
    const isPanel = x === 0 || y === 0 || x === 8;
    const isRivet = (x === 2 || x === 6 || x === 10 || x === 14) && (y === 2 || y === 13);
    if (isRivet) return [204, 216, 232];
    const streak = (y % 2 === 0 ? 7 : -5) + (isPanel ? -28 : 0);
    const [r, g, b] = shadeBlockPixel("#303a4e", x, y, 16, 16, 15, 10, false);
    return [r + streak, g + streak, b + streak];
  });

  // Forged dark iron (barrel bands, blade fuller, grenade pin)
  const iron = makePixelTex(16, 16, (x, y) => {
    const [r, g, b] = shadeBlockPixel("#2a2e38", x, y, 16, 16, 16, 14, true);
    const glint = (x + y) % 5 === 0 ? 18 : 0;
    return [r + glint, g + glint, b + glint];
  });

  // Ribbed voxel cactus green with vertical dark ridges & pale thorn pixels
  const cactus = makePixelTex(16, 16, (x, y) => {
    const thorn = x % 4 === 1 && y % 4 === 2;
    if (thorn) return [228, 236, 178];
    const rib = x % 4 === 0 ? -30 : x % 4 === 2 ? 15 : 0;
    const [r, g, b] = shadeBlockPixel("#2d6f44", x, y, 16, 16, 17, 10, false);
    return [r + rib, g + rib, b + rib];
  });

  // Higher-resolution crisp 48x24 pixel-art Earth globe (cleaner continent clusters + coastal sand + deep ocean)
  const earth = makePixelTex(48, 24, (x, y) => {
    if (y <= 1 || y >= 22) return shadeBlockPixel("#e8f0fa", x, y, 48, 24, 18, 9, false);
    const americas =
      (x >= 5 && x <= 14 && y >= 4 && y <= 11) ||
      (x >= 10 && x <= 16 && y >= 11 && y <= 19) ||
      (x >= 7 && x <= 12 && y >= 9 && y <= 13);
    const eurasiaAfrica =
      (x >= 21 && x <= 30 && y >= 4 && y <= 16) ||
      (x >= 24 && x <= 42 && y >= 4 && y <= 11) ||
      (x >= 31 && x <= 38 && y >= 10 && y <= 14);
    const australia = x >= 36 && x <= 43 && y >= 15 && y <= 19;
    const land = americas || eurasiaAfrica || australia;
    if (land) {
      const mountain = phash(x >> 1, y >> 1, 19) > 0.78 && y > 4 && y < 18;
      const coast = phash(x, y, 20) > 0.8;
      if (mountain) return shadeBlockPixel("#9aa868", x, y, 48, 24, 21, 10, false);
      if (coast) return shadeBlockPixel("#89a658", x, y, 48, 24, 22, 10, false);
      return shadeBlockPixel("#2f8a4c", x, y, 48, 24, 23, 12, false);
    }
    const trench = phash(x >> 1, y >> 1, 24) < 0.25 ? -14 : 0;
    const wave = (x + y) % 6 === 0 ? 10 : 0;
    const [r, g, b] = shadeBlockPixel("#1b4f8c", x, y, 48, 24, 25, 8, false);
    return [r + wave + trench, g + wave + trench, b + wave + trench];
  });

  // Richer wood-grain planked staves for barrel & pistol grip
  const wood = makePixelTex(16, 16, (x, y) => {
    const seam = x % 4 === 0 ? -38 : 0;
    const grain = (Math.sin(y * 1.1 + x * 0.8) > 0.35 ? 14 : -8);
    const [r, g, b] = shadeBlockPixel("#8f3428", x, y, 16, 16, 26, 12, true);
    return [r + seam + grain, g + seam + grain, b + seam + grain];
  });

  // Bright, ultra-clear daylight voxel building facades with reflective sky-blue glass windows!
  const makeTower = (wallHex: string, glassHex: string, frameHex: string, seed: number) =>
    makePixelTex(16, 32, (x, y) => {
      const isCornice = y === 0 || y === 1 || y === 31 || y % 8 === 0;
      if (isCornice) return shadeBlockPixel(frameHex, x, y, 16, 32, seed, 8, false);
      const wx = x % 4;
      const wy = y % 4;
      const isWindow = wx >= 1 && wx <= 2 && wy >= 1 && wy <= 2;
      if (isWindow) {
        const floorRow = Math.floor(y / 4);
        const colIdx = Math.floor(x / 4);
        const skyReflect = phash(colIdx, floorRow, seed + 55);
        // Subtle crisp window pane highlight in top-left pixel
        const glint = wx === 1 && wy === 1 ? 38 : 0;
        const [r, g, b] = hexToRgb(skyReflect > 0.65 ? "#7db9eb" : glassHex);
        return [r + glint, g + glint, b + glint];
      }
      return shadeBlockPixel(wallHex, x, y, 16, 32, seed + 5, 8, false);
    });

  // Warm sunlit cream-sandstone & clear slate-blue daylight facades
  const towerLit = makeTower("#dbd2be", "#467eb3", "#b8ac94", 30);
  const towerDark = makeTower("#9eaec2", "#355373", "#7d8fa6", 31);

  // Clean sunlit pixel-art concrete/asphalt road (high contrast so dark sun shadows pop!)
  const road = makePixelTex(
    16,
    16,
    (x, y) => {
      const tx = Math.floor(x / 4);
      const ty = Math.floor(y / 4);
      const tileJitter = (phash(tx, ty, 40) - 0.5) * 14;
      const edge = x % 4 === 0 || y % 4 === 0 ? -12 : 0;
      const speck = phash(x, y, 41) > 0.88 ? 16 : phash(x, y, 42) < 0.08 ? -14 : 0;
      return [102 + tileJitter + edge + speck, 108 + tileJitter + edge + speck, 118 + tileJitter + edge + speck];
    },
    6,
    10
  );

  // Shaded crimson voxel block (heart micro-voxels, ruby accents)
  const crimson = makePixelTex(16, 16, (x, y) => {
    const hi = x >= 2 && x <= 5 && y >= 2 && y <= 4 ? 36 : 0;
    const [r, g, b] = shadeBlockPixel("#d92f42", x, y, 16, 16, 45, 10, true);
    return [r + hi, g + hi, b + hi];
  });

  // Denim/jacket texture for bystanders
  const bystanderBlue = makePixelTex(16, 16, (x, y) =>
    shadeBlockPixel("#3c5e82", x, y, 16, 16, 46, 14, true)
  );

  const all = [
    skin, hair, suit, shirt, pants, gown, gold, stone, obsidian,
    metal, iron, cactus, earth, wood, towerLit, towerDark, road, crimson, bystanderBlue,
  ];

  return {
    skin, hair, suit, shirt, pants, gown, gold, stone, obsidian,
    metal, iron, cactus, earth, wood, towerLit, towerDark, road, crimson, bystanderBlue,
    dispose: () => all.forEach((t) => t.dispose()),
  };
}
