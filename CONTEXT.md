# Project State
- Master Rules Playbook: **`style.md` (Sections 1–11)** — always read before starting/editing any project (includes all learned daylight, voxel, articulated human, zero-duplicate, vehicle, audio, API, and verification rules + reusable prompt template)
- Format: 1080x1920 (9:16), 30fps
- Active Project: knife-brows
- Current Step: Bright golden-hour daylight overhaul complete — sunlit sky dome w/ visible sun disc, real warm directional sun + `hemisphereLight` + `1024px` crisp shadows, bright cream/terracotta/slate daylight buildings (`ghar`), lighter concrete road for sharp shadow contrast, removed night rain/embers/lamp cones/silhouette slabs/heavy vignette & film grain
- Next Task: Optional custom lyric timing tweaks in `src/projects/knife-brows/config.ts` or full final render to `out/knife-brows.mp4` when requested

## Active Project (`knife-brows`)
- Raw Source Audio (untouched): `public/assets/projects/Knife Brows/voice/WhatsApp Audio 2026-12-30 at 1.56.58 PM.mpeg` (`179.304s`, MP3 44.1 kHz stereo 128 kbps)
- Prepped Song Reel Cut: `public/assets/prep/knife-brows/knife_brows_reel.mp3` (`12.8s → 46.5s` = **`33.700s` / `1012` frames @ 30fps**, smooth fade-in/out; **real 808 bass drop at frame `358`**)
- Real Beat Sync: 1012-frame 30fps bass (`28–150Hz`) envelope embedded in `src/projects/knife-brows/config.ts` (`getSongBeatPulse`) + 35 action-synced Openverse API SFX cues (`KB_SFX_CUES` via `src/lib/apiAssets.ts`, pitch-shaped `playbackRate` for heavy slams, thuds, razor arrow zips, and lock chimes)
- 3D/VFX Stack (optimized for smooth 30 FPS playback): procedural FBM noise + normal/roughness/AO maps (`64px`), precomputed `26×30` deformed terrain (no per-frame JS vertex loop), offline HDRI sky (`64px` `Lightformer` + GLSL dome), `512px` soft shadows (`shadows="percentage"`), 4-wheel suspension physics, 3 lightweight particle systems (zero-GC sparks, embers, rain), 4 volumetric lamp cones + headlight cones, velocity motion blur, `ACESFilmicToneMapping` + `FILTER_PRESETS.knifeBrowsCinema`
- Bespoke Story Scenes (`VoxelStoryProps.tsx`):
  1. `SceneEyesArsenal`: voxel eyes + golden knife brows + stylized pistol, knife, grenade, barud barrel
  2. `SceneHeartCapture`: hero reaching to capture crimson 7×6 pixel heart into golden cage
  3. `SceneStareKnockout` (`5.7–8.5s`): eye-level 1-on-1 Dhanda stare showdown — 1 articulated `RunningVoxelGuy` sprints away in panic & trips
  4. `SceneDominoCity` (`8.5–11.8s` unique plaza scene): high-angle aerial sunlit town square w/ terracotta market buildings, green voxel trees & 4 townsfolk scattering radially in 4 directions leaving dropped bags (zero repeat of `w03`)
  5. `SceneLadyWebGlobe` (`22.5–25.4s`): beautified lady (brows, eyeliner wings, smiling lips, gold Jhumka earrings, ruby bindi) + true round 3D tilted spinning Earth globe (`sphereGeometry`, atmospheric glow, drifting cloud puffs, zero rings)
  6. `SceneMexicoMirage`: sunset amber sun disc + twin voxel cacti + floating amber bottle mirage
  7. `SceneSplitHeartArrow`: clean 2-half splitting heart sliced by golden voxel arrow above hero brows
  8. `SceneNaturalGlow`: radiant golden halo + blooming voxel flowers behind glamorous lady
  9. `SceneHeartVaultDrop` (`14.8–17.6s` unique drop): dark marble pedestal + squeezing gold vault pillars + 6 dropping vertical prison bars + horizontal clamp beams + snapping 3D golden padlock & impact sparks locking the `17×14` heart (zero rings)
  10. `SceneGoldenGateDrop` (`17.6–20.4s` unique drop): twin opening obsidian-gold gateway doors + center hero silhouette + crossed shoulder blades + pulled spirit wisps
  11. `SceneShamshaanSkylineDrop` (`20.4–22.5s` unique drop): blood-amber dusk moon over blackout city towers + stone monoliths + flickering golden lanterns + rising ash cubes
- Raw Ref Folder: `public/assets/projects/Knife Brows/ref/instagram_1798609471686(720p).mp4` (`720x720`, `30fps`, `29.0s`)
- Optional: paste custom lyric lines to replace the short hook phrases in `KB_BEATS` (`src/projects/knife-brows/config.ts`)

## Canonical Reference Locations (Single Source of Truth)
| Category | Exact Location | Rule |
| --- | --- | --- |
| Manual / raw project videos, voiceover, screenshots, logos, ref reels | `public/assets/projects/<project>/` (`ref/`, `voice/`, `video/`, `images/`, `logos/`) | Put raw files here **only** — never duplicate into `prep/` or `common/` |
| Prepped FFmpeg CFR/cropped clips | `public/assets/prep/<project>/` | Auto-derived from `projects/<project>/` |
| API-fetched **sfx, bgm, gifs, avatars, anime** | `public/assets/common/` (`credits.json`, `anime/manifest.json`) | Managed solely via `node scripts/fetch-assets.mjs`; imported strictly via **`src/lib/apiAssets.ts`** |
| **Filters, vignette & film grain** | **`src/lib/filters.ts`** | Use `FILTER_PRESETS.<name>.css` only — **no inline one-off CSS filter strings** |
| Rendered previews & final MP4s | `out/` | Never store source files here |

## Active API Manifests (`src/lib/apiAssets.ts`)
- **Avatars (DiceBear v9):** `API_AVATARS.{chalchitra,otherOtt,viewer,host}` → `credits.json`
- **Anime (AniList GraphQL fallback):** `API_ANIME` / `getApiAnime(i)` → `anime/manifest.json`
- **SFX & BGM (Openverse API):** `API_AUDIO_PATHS.{bgm,sfx.{whoosh,pop,ding}}` → `credits.json` (`ov_bgm.mp3` ducks `0.14` speech / `0.20` pause)
- **GIFs (optional free `GIPHY_API_KEY` in `.env`):** `getApiGif(slug)` → `credits.json` (returns `null` safely if none fetched)

## Previous Project (`chalchitra`)
- Raw Source Folder: `public/assets/projects/Chalchitra APK/`
  - Voiceover: `voice/WhatsApp Audio 2026-12-28 at 9.51.11 PM.mp4` (`80.364376s` / `2411` frames @ 30fps)
  - Project BGM (untouched raw): `voice/Roi_[Instrumental](128k).mp3.mpeg` (`237.505s`, MP3 44.1 kHz stereo 128 kbps)
  - Prepped BGM (active): `assets/prep/chalchitra/bgm_roi_instrumental.mp3` (`80.36s`, `-1 dB`, fade-in/out; ducks `0.12` speech / `0.18` pause)
  - Raw Recordings: `video/Screenrecording_20261228_215222.mp4`, `video/Screenrecording_20261228_230836.mp4`
  - Unused watermarked logo still inside source folder (excluded from code): `logos/1000_F_416930698_zpV7oPMqpFzCUYETC9K2JH0B0BfRlKra.webp`
- Prepped Clips: `public/assets/prep/chalchitra/` (21 clean unique files)
- Previews: `out/preview_chalchitra_hook.mp4` (`0–179`), `out/preview_chalchitra_walkthrough.mp4` (`1470–1667`)
- Rule: Always reply in short, direct bullet points. No unnecessary explanations.
