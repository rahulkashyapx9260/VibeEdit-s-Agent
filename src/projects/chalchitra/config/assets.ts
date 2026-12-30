import { staticFile } from "remotion";
import {
  API_AUDIO_PATHS,
  API_AVATARS,
  getApiAnime,
} from "../../../lib/apiAssets";
import {
  EDITORIAL_COLORS,
  FONTS,
  REELS_VIDEO_FORMAT,
  SAFE_ZONE,
} from "../../../shared/constants";
import type { ProjectAudioConfig, SfxCue } from "../../../shared/types";

export const CHALCHITRA_FPS = REELS_VIDEO_FORMAT.fps;
export const CHALCHITRA_WIDTH = REELS_VIDEO_FORMAT.width;
export const CHALCHITRA_HEIGHT = REELS_VIDEO_FORMAT.height;
// Voiceover ffprobe duration: 80.364376s -> ceil(80.364376 * 30) = 2411 frames
export const CHALCHITRA_DURATION_SEC = 80.364376;
export const CHALCHITRA_DURATION_FRAMES = Math.ceil(
  CHALCHITRA_DURATION_SEC * CHALCHITRA_FPS
);

export const COLORS = EDITORIAL_COLORS;
export { FONTS, SAFE_ZONE };

// Canonical raw source location (manual/project-owned media only)
const PROJECT_BASE = "assets/projects/Chalchitra APK";
// FFmpeg-prepped output clips derived strictly from PROJECT_BASE
const PREP_BASE = "assets/prep/chalchitra";

export const ASSETS = {
  // Project-owned voiceover & brand logos
  voiceover: staticFile(
    `${PROJECT_BASE}/voice/WhatsApp Audio 2026-12-28 at 9.51.11 PM.mp4`
  ),
  logoChalchitra: staticFile(`${PREP_BASE}/chalchitra_icon.jpg`),
  logoNetflix: staticFile(
    `${PROJECT_BASE}/logos/adfcdfe71078a15e0a7351d0299dc316.webp`
  ),
  logoPrime: staticFile(`${PROJECT_BASE}/logos/prime-video.webp`),
  logoPrimeBlue: staticFile(
    `${PROJECT_BASE}/logos/Amazon-Prime-Video-Logo-2022-500x281.webp`
  ),
  logoHotstar: staticFile(
    `${PROJECT_BASE}/logos/abf2c1224601701.Y3JvcCwxMDA3LDc4OCwxOTcsMA.webp`
  ),
  logoSonyLiv: staticFile(`${PROJECT_BASE}/logos/Sony_Liv.webp`),
  // Project-owned photos & posters (prepped)
  imgSrkCool: staticFile(`${PREP_BASE}/srk_cool.jpg`),
  imgSrkSuit: staticFile(`${PREP_BASE}/srk_suit.jpg`),
  imgKingPoster: staticFile(`${PREP_BASE}/king_poster.jpg`),
  imgFreeBadge: staticFile(`${PREP_BASE}/free_badge.png`),
  // Project-owned UI screenshots (prepped)
  shotHome: staticFile(`${PREP_BASE}/shot_home.jpg`),
  shotLang: staticFile(`${PREP_BASE}/shot_lang.jpg`),
  shotLive: staticFile(`${PREP_BASE}/shot_live.jpg`),
  shotSeries: staticFile(`${PREP_BASE}/shot_series.jpg`),
  shotMovies: staticFile(`${PREP_BASE}/shot_movies.jpg`),
  shotMyList: staticFile(`${PREP_BASE}/shot_mylist.jpg`),
  // Project-owned 30fps CFR screen-recording clips (prepped)
  clipSplash: staticFile(`${PREP_BASE}/clip_splash.mp4`),
  clipBrowse: staticFile(`${PREP_BASE}/clip_browse.mp4`),
  clipTabs: staticFile(`${PREP_BASE}/clip_tabs.mp4`),
  clipHero: staticFile(`${PREP_BASE}/clip_hero.mp4`),
  clipCricket1: staticFile(`${PREP_BASE}/clip_cricket1.mp4`),
  clipShow: staticFile(`${PREP_BASE}/clip_show.mp4`),
  clipPanchayat: staticFile(`${PREP_BASE}/clip_panchayat.mp4`),
  clipAnime: staticFile(`${PREP_BASE}/clip_anime.mp4`),
  clipLiveTvScroll: staticFile(`${PREP_BASE}/clip_livetv_scroll.mp4`),
  clipTennis: staticFile(`${PREP_BASE}/clip_tennis.mp4`),
  // Strictly manifest-driven API assets (avatars + anime via src/lib/apiAssets.ts)
  apiAvatarChalchitra: API_AVATARS.chalchitra,
  apiAvatarOtherOtt: API_AVATARS.otherOtt,
  apiAvatarViewer: API_AVATARS.viewer,
  apiAvatarHost: API_AVATARS.host,
  apiAnime1: getApiAnime(0).src,
  apiAnime2: getApiAnime(1).src,
  apiAnime3: getApiAnime(2).src,
  apiAnime4: getApiAnime(3).src,
} as const;

/**
 * Project-provided BGM (prepped cleanly to exact 80.365s in assets/prep/chalchitra/).
 * SFX remain strictly manifest-driven Openverse API audio (resolved via credits.json).
 * BGM ducks dynamically to ~0.12 during speech and lifts gently to ~0.18 in pauses.
 */
export const AUDIO_CONFIG: ProjectAudioConfig = {
  bgm: {
    available: true,
    path: `${PREP_BASE}/bgm_roi_instrumental.mp3`,
    volumeUnderSpeech: 0.12,
    volumeInPause: 0.18,
    fadeInFrames: 18,
    fadeOutFrames: 45,
  },
  sfx: {
    whoosh: { available: true, path: API_AUDIO_PATHS.sfx.whoosh, volume: 0.2, maxSec: 1.4 },
    pop: { available: true, path: API_AUDIO_PATHS.sfx.pop, volume: 0.24, maxSec: 0.3 },
    ding: { available: true, path: API_AUDIO_PATHS.sfx.ding, volume: 0.22, maxSec: 1.8 },
  },
  splitVoices: {
    enabled: false,
    tracks: [
      { label: "VO Viewer", path: `${PROJECT_BASE}/voice/voice_viewer.mp3`, from: 0 },
      { label: "VO Chalchitra 1", path: `${PROJECT_BASE}/voice/voice_chalchitra_1.mp3`, from: 147 },
      { label: "VO Other OTTs 1", path: `${PROJECT_BASE}/voice/voice_other_ott_1.mp3`, from: 369 },
      { label: "VO Chalchitra 2", path: `${PROJECT_BASE}/voice/voice_chalchitra_2.mp3`, from: 612 },
      { label: "VO Other OTTs 2", path: `${PROJECT_BASE}/voice/voice_other_ott_2.mp3`, from: 972 },
      { label: "VO Host", path: `${PROJECT_BASE}/voice/voice_host.mp3`, from: 1257 },
    ],
  },
};

export const SFX_CUES: SfxCue[] = [
  // Scene 1: SceneHook (0 - 147)
  { id: "s01_hook_in", frame: 0, kind: "whoosh" },
  { id: "s01_ott_1", frame: 50, kind: "pop" },
  { id: "s01_ott_2", frame: 55, kind: "pop" },
  { id: "s01_ott_3", frame: 60, kind: "pop" },
  { id: "s01_ott_4", frame: 65, kind: "pop" },

  // Scene 2: SceneChalchitraPitch1 (147 - 369)
  { id: "s02_in", frame: 147, kind: "whoosh" },
  { id: "s02_flip", frame: 151, kind: "pop" },
  { id: "s02_free_payoff", frame: 302, kind: "ding" },

  // Scene 3: ScenePaidVillain1 (369 - 612)
  { id: "s03_in", frame: 369, kind: "whoosh" },
  { id: "s03_lock_1", frame: 373, kind: "pop" },
  { id: "s03_lock_2", frame: 378, kind: "pop" },
  { id: "s03_lock_3", frame: 383, kind: "pop" },
  { id: "s03_lock_4", frame: 388, kind: "pop" },
  { id: "s03_nopay_payoff", frame: 459, kind: "ding" },

  // Scene 4: SceneChalchitraCounter (612 - 972)
  { id: "s04_in", frame: 612, kind: "whoosh" },
  { id: "s04_ott_1", frame: 616, kind: "pop" },
  { id: "s04_ott_2", frame: 621, kind: "pop" },
  { id: "s04_ott_3", frame: 626, kind: "pop" },
  { id: "s04_ott_4", frame: 631, kind: "pop" },
  { id: "s04_feat_1", frame: 712, kind: "pop" },
  { id: "s04_feat_2", frame: 718, kind: "pop" },
  { id: "s04_live_payoff", frame: 888, kind: "ding" },

  // Scene 5: SceneStandoff2 (972 - 1257)
  { id: "s05_in", frame: 972, kind: "whoosh" },
  { id: "s05_flip", frame: 976, kind: "pop" },
  { id: "s05_callout_payoff", frame: 1122, kind: "ding" },

  // Scene 6: Hero3DReveal (1257 - 1374)
  { id: "s06_in", frame: 1257, kind: "whoosh" },
  { id: "s06_hero_payoff", frame: 1272, kind: "ding" },

  // Scene 7: SceneWalkthrough (1374 - 1968)
  { id: "s07_in", frame: 1374, kind: "whoosh" },
  { id: "s07_beat1_sports", frame: 1474, kind: "pop" },
  { id: "s07_beat2_anime", frame: 1576, kind: "pop" },
  { id: "s07_beat3_4k", frame: 1672, kind: "pop" },
  { id: "s07_beat4_lang", frame: 1762, kind: "pop" },
  { id: "s07_adfree_payoff", frame: 1852, kind: "ding" },

  // Scene 8: SceneCTA (1968 - 2411)
  { id: "s08_in", frame: 1968, kind: "whoosh" },
  { id: "s08_step1", frame: 1972, kind: "pop" },
  { id: "s08_step2", frame: 1986, kind: "pop" },
  { id: "s08_step3", frame: 2000, kind: "pop" },
  { id: "s08_dm_payoff", frame: 2042, kind: "ding" },
];
