import { staticFile } from "remotion";
import { REELS_VIDEO_FORMAT, SAFE_ZONE } from "../../shared/constants";

export const KB_FPS = REELS_VIDEO_FORMAT.fps;
export const KB_WIDTH = REELS_VIDEO_FORMAT.width;
export const KB_HEIGHT = REELS_VIDEO_FORMAT.height;
// Trimmed Knife Brows Reel cut (12.8s -> 46.5s of original 179.3s track) = 33.700s -> 1012 frames @ 30fps
export const KB_DURATION_FRAMES = 1012;
export const KB_DROP_FRAME = 354; // Bass drop onset (first massive kick hit @ frame 360)

export { SAFE_ZONE };

export const KB_COLORS = {
  nightSky: "#182238",
  asphalt: "#232833",
  ivory: "#F5F1E8",
  gold: "#FFCC00",
  amber: "#D4A338",
  crimson: "#C4343B",
  steel: "#8FA3B8",
  shadow: "#07080C",
} as const;

export const KB_FONTS = {
  voxel: '"Consolas", "Courier New", "Arial Black", monospace',
  display: '"Montserrat", "Poppins", "Arial Black", sans-serif',
} as const;

export const KB_AUDIO = {
  available: true,
  src: staticFile("assets/prep/knife-brows/knife_brows_reel.mp3"),
  volume: 1,
} as const;

/** Exact FFmpeg-detected major kick/808 transient frames in knife_brows_reel.mp3 @ 30fps */
export const KB_KICK_FRAMES = [
  360, 396, 410, 438, 471, 492, 522, 553, 574, 601,
  641, 655, 687, 724, 738, 766, 799, 819, 850, 881,
  902, 928, 969, 982,
] as const;

/**
 * Real per-frame 30fps bass (28-150Hz) kick/808 amplitude digits (0-9)
 * extracted via FFmpeg from public/assets/prep/knife-brows/knife_brows_reel.mp3 (1012 frames).
 */
const KB_BASS_PACKED =
  "0000000000000000000010000100000010010100000000000000000110000010000001111000000000000000000000000001000000000000000000000001000000000000000000000000000000100000000000000000000000011110010000000101000000001110000000000001000000010011011110000000000000000000000000010001000000000100100000000000000000000000000000000000000000000000000000000011010011000000000000467411222233334421111222323343431111237632101112223484433111113222333334311111356357631122233334442111132223343445552112222211111222357633311111222233334421111222237752112223333443111122223333344965112222321111122335655331011222223333341111125753878112223333334311112223333334411111264521011111111667100367611111000000000000000267511122223333431111222333334342111226862211111222368523211112222333333411112267857851112223333443111122233344346864111223310111222346673421111222223333431111122335851112223333443111112223333343776111222321111122235795331011122223334342111114862785211222233334311112222333334421111248552011112222656532146311111111111000000000";

/** Real song bass-kick amplitude (0..1) driving suspension, lights, sparks, sky & brows */
export function getSongBeatPulse(frame: number): number {
  const idx = Math.max(0, Math.min(KB_BASS_PACKED.length - 1, Math.round(frame)));
  const a = KB_BASS_PACKED.charCodeAt(Math.max(0, idx - 1)) - 48;
  const b = KB_BASS_PACKED.charCodeAt(idx) - 48;
  const c = KB_BASS_PACKED.charCodeAt(Math.min(KB_BASS_PACKED.length - 1, idx + 1)) - 48;
  return Math.min(1, (a * 0.2 + b * 0.6 + c * 0.2) / 8.5);
}

/** Deterministic camera motion speed (0..1) synced to scene cuts & exact 24 kick hits */
export function getCameraVelocity(frame: number): number {
  let boost = 0;
  for (const c of KB_CUT_FRAMES) {
    const dist = Math.abs(frame - c);
    if (dist < 10) {
      boost = Math.max(boost, (1 - dist / 10) * (c === KB_DROP_FRAME ? 1.0 : 0.72));
    }
  }
  for (const k of KB_KICK_FRAMES) {
    const dist = frame - k;
    if (dist >= 0 && dist < 5) {
      boost = Math.max(boost, (1 - dist / 5) * 0.55);
    }
  }
  return Math.min(1, boost + getSongBeatPulse(frame) * 0.35);
}

export type WordVisualMode =
  | "eyes"
  | "heart"
  | "target"
  | "city"
  | "suv"
  | "heart_drop"
  | "gate"
  | "skyline"
  | "globe"
  | "desert"
  | "knife_brows"
  | "glow";

export interface VoxelBeat {
  id: string;
  from: number;
  duration: number;
  mode: WordVisualMode;
  line1: string;
  line2: string;
  accentWord?: string;
  tiltDeg: number;
  zone: "top" | "center" | "bottom";
}

/**
 * 12 word-synced visual cues matching exact phrases & kick hits inside knife_brows_reel.mp3.
 * Every visual prop in VoxelWorld directly illustrates the words being sung at that moment!
 */
export const KB_BEATS: VoxelBeat[] = [
  { id: "w01", from: 0, duration: 87, mode: "eyes", line1: "MAUT KA", line2: "SAMAAN", accentWord: "SAMAAN", tiltDeg: -4, zone: "top" },
  { id: "w02", from: 87, duration: 84, mode: "heart", line1: "KABJE", line2: "DILAAN PE", accentWord: "KABJE", tiltDeg: 4, zone: "top" },
  { id: "w03", from: 171, duration: 84, mode: "target", line1: "BINA GOLI", line2: "KHEECHE JAAN", accentWord: "JAAN", tiltDeg: -4, zone: "top" },
  { id: "w04", from: 255, duration: 99, mode: "city", line1: "ZINDA LAASH", line2: "SHAMSHAAN", accentWord: "SHAMSHAAN", tiltDeg: 3, zone: "top" },
  { id: "w05", from: 354, duration: 90, mode: "suv", line1: "CHALLI NAINA", line2: "MAUT SAMAAN", accentWord: "MAUT", tiltDeg: -5, zone: "top" },
  { id: "w06", from: 444, duration: 84, mode: "heart_drop", line1: "DILAAN PE", line2: "KABJE", accentWord: "KABJE", tiltDeg: 5, zone: "top" },
  { id: "w07", from: 528, duration: 84, mode: "gate", line1: "BINA GOLI", line2: "KHEECHE JAAN", accentWord: "JAAN", tiltDeg: -4, zone: "top" },
  { id: "w08", from: 612, duration: 63, mode: "skyline", line1: "SHEHAR", line2: "SHAMSHAAN", accentWord: "SHAMSHAAN", tiltDeg: 3, zone: "top" },
  { id: "w09", from: 675, duration: 87, mode: "globe", line1: "HUSAN KA", line2: "JAALA", accentWord: "JAALA", tiltDeg: -4, zone: "top" },
  { id: "w10", from: 762, duration: 72, mode: "desert", line1: "NASHA", line2: "MEXICO AALA", accentWord: "MEXICO", tiltDeg: 4, zone: "top" },
  { id: "w11", from: 834, duration: 93, mode: "knife_brows", line1: "DIL CHEER KE", line2: "TEER EYEBROW", accentWord: "EYEBROW", tiltDeg: -4, zone: "top" },
  { id: "w12", from: 927, duration: 85, mode: "glow", line1: "FACE PE", line2: "GLOW", accentWord: "GLOW", tiltDeg: 0, zone: "top" },
];

export type KbSfxKind = "whoosh" | "pop" | "ding";

export interface KbSfxCue {
  id: string;
  frame: number;
  kind: KbSfxKind;
  /** Playback speed / pitch shape (lower = heavier slam/thud, higher = razor zip/chime) */
  rate: number;
  volume: number;
  maxSec: number;
}

/**
 * Action-synced SFX cues mapped to every major visual event across all 12 beats.
 * Driven strictly by API-fetched Openverse files in src/lib/apiAssets.ts (zero manual SFX paths).
 */
export const KB_SFX_CUES: KbSfxCue[] = [
  // w01: SceneEyesArsenal (0–87) — arsenal pops
  { id: "w01_open", frame: 0, kind: "whoosh", rate: 1.15, volume: 0.18, maxSec: 0.6 },
  { id: "w01_pistol", frame: 2, kind: "pop", rate: 0.9, volume: 0.24, maxSec: 0.18 },
  { id: "w01_blade", frame: 12, kind: "pop", rate: 1.25, volume: 0.24, maxSec: 0.16 },
  { id: "w01_grenade", frame: 24, kind: "pop", rate: 0.85, volume: 0.24, maxSec: 0.18 },
  { id: "w01_barrel", frame: 36, kind: "pop", rate: 0.72, volume: 0.26, maxSec: 0.22 },

  // w02: SceneHeartCapture (87–171)
  { id: "w02_in", frame: 87, kind: "whoosh", rate: 1.1, volume: 0.2, maxSec: 0.55 },
  { id: "w02_capture", frame: 140, kind: "ding", rate: 1.15, volume: 0.22, maxSec: 0.9 },

  // w03: SceneStareKnockout (171–255) — gaze blast, trip thud, dizzy stars
  { id: "w03_in", frame: 171, kind: "whoosh", rate: 1.05, volume: 0.2, maxSec: 0.5 },
  { id: "w03_gaze", frame: 185, kind: "whoosh", rate: 1.55, volume: 0.26, maxSec: 0.45 },
  { id: "w03_trip", frame: 216, kind: "pop", rate: 0.55, volume: 0.3, maxSec: 0.28 },
  { id: "w03_stars", frame: 225, kind: "ding", rate: 1.35, volume: 0.2, maxSec: 0.75 },

  // w04: SceneDominoCity (255–354) — 4 townsfolk collapsing across town square
  { id: "w04_in", frame: 255, kind: "whoosh", rate: 0.95, volume: 0.2, maxSec: 0.6 },
  { id: "w04_fall1", frame: 285, kind: "pop", rate: 0.62, volume: 0.24, maxSec: 0.24 },
  { id: "w04_fall2", frame: 297, kind: "pop", rate: 0.58, volume: 0.24, maxSec: 0.24 },
  { id: "w04_fall3", frame: 309, kind: "pop", rate: 0.55, volume: 0.24, maxSec: 0.24 },
  { id: "w04_fall4", frame: 321, kind: "pop", rate: 0.52, volume: 0.25, maxSec: 0.26 },

  // w05: PhysicsVoxelSuv (354–444) — bass drop + SUV speed pass
  { id: "w05_drop", frame: 354, kind: "whoosh", rate: 0.8, volume: 0.32, maxSec: 0.95 },
  { id: "w05_kick", frame: 360, kind: "pop", rate: 0.55, volume: 0.3, maxSec: 0.26 },
  { id: "w05_pass", frame: 400, kind: "whoosh", rate: 1.35, volume: 0.22, maxSec: 0.65 },

  // w06: SceneHeartVaultDrop (444–528) — cage slam, prison bars, clamp & padlock lock!
  { id: "w06_in", frame: 444, kind: "whoosh", rate: 0.95, volume: 0.2, maxSec: 0.5 },
  { id: "w06_pillars", frame: 468, kind: "pop", rate: 0.5, volume: 0.32, maxSec: 0.28 },
  { id: "w06_bars", frame: 478, kind: "pop", rate: 0.64, volume: 0.28, maxSec: 0.24 },
  { id: "w06_clamp", frame: 489, kind: "pop", rate: 0.72, volume: 0.28, maxSec: 0.22 },
  { id: "w06_lock", frame: 491, kind: "ding", rate: 0.95, volume: 0.28, maxSec: 1.05 },

  // w07: SceneGoldenGateDrop (528–612) — doors opening + wisps pulled
  { id: "w07_gate", frame: 528, kind: "whoosh", rate: 0.75, volume: 0.26, maxSec: 1.0 },
  { id: "w07_wisp", frame: 562, kind: "ding", rate: 1.22, volume: 0.2, maxSec: 0.8 },

  // w08: SceneShamshaanSkylineDrop (612–675)
  { id: "w08_fly", frame: 612, kind: "whoosh", rate: 0.9, volume: 0.2, maxSec: 0.7 },

  // w09: SceneLadyWebGlobe (675–762)
  { id: "w09_in", frame: 675, kind: "whoosh", rate: 1.1, volume: 0.2, maxSec: 0.5 },
  { id: "w09_sparkle", frame: 690, kind: "ding", rate: 1.28, volume: 0.22, maxSec: 0.95 },

  // w10: SceneMexicoMirage (762–834)
  { id: "w10_in", frame: 762, kind: "whoosh", rate: 0.95, volume: 0.2, maxSec: 0.6 },

  // w11: SceneSplitHeartArrow (834–927) — razor arrow zip + clean heart split
  { id: "w11_in", frame: 834, kind: "whoosh", rate: 1.08, volume: 0.18, maxSec: 0.5 },
  { id: "w11_arrow", frame: 852, kind: "whoosh", rate: 1.65, volume: 0.28, maxSec: 0.5 },
  { id: "w11_split", frame: 858, kind: "pop", rate: 0.65, volume: 0.3, maxSec: 0.25 },

  // w12: SceneNaturalGlow (927–1012) — final glow shimmer
  { id: "w12_in", frame: 927, kind: "whoosh", rate: 0.95, volume: 0.2, maxSec: 0.65 },
  { id: "w12_shimmer", frame: 942, kind: "ding", rate: 1.05, volume: 0.24, maxSec: 1.4 },
];

export const KB_CUT_FRAMES = KB_BEATS.map((b) => b.from);
