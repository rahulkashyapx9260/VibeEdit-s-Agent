# VibeEdit's — Master Video Style Guide

## 1. Reference Matching First (Highest Priority)
- Always inspect `public/assets/projects/<project>/ref/` before writing scenes.
- Mirror the reference video's **pacing, cut frequency, hook energy, camera/zoom feel, and layout rhythm**, then upgrade clarity, sharpness, and polish.
- Never copy watermarks, muddy compression, or bad caption placement from the reference.

## 2. Output Specs & Safe Zones
- **Format:** `1080x1920` (9:16) at `30fps` (use `60fps` only when source footage is 60fps and heavy motion demands it).
- **Render Quality:** H.264/MP4 high-bitrate export (`crf` ~16–18 equivalent via FFmpeg/Remotion), crisp text antialiasing, zero frame drops.
- **Safe Zones:** Keep titles, CTAs, and word-by-word captions clear of top (`220px`), bottom (`320px`), and right (`160px`) UI zones.

## 3. Quality Enhancement Pipeline
- **Normalization:** Match exposure, contrast, and white balance across mixed clips (iPhone, Pexels, screen recordings, memes/GIFs) so everything feels shot in one session.
- **Upscale / Sharpen:** Handled via source-level prep / FFmpeg polish (`scale` with `lanczos` + light `unsharp`), not inside Remotion frames; skip harsh sharpening on GIFs and memes.
- **Motion on Stills:** Every static image, screenshot, GIF, or logo must have alive motion (subtle `1.0 -> 1.06` Ken Burns zoom, spring pop, or parallax).
- **Depth & Polish:** Use soft drop shadows, subtle edge vignette, and optional light-leak/grain blend passes only when they add mood without washing out text.

## 4. Pacing, Hooks & Transitions
- **0–3s Hook:** Instant visual punch + bold headline + motion; zero slow logo intros or dead silence.
- **Pattern Interrupts:** Shift framing, B-roll, zoom depth, or graphic callout every `2–3s`.
- **Transitions:** Whip pans, punch zooms, directional slides, or match cuts (`6–10 frames` max).

## 5. Typography & Kinetic Captions
- **Fonts:** Bold display font (`Montserrat Black` / `Poppins ExtraBold`) for hooks; clean sans (`Inter Bold`) for captions & UI labels.
- **Contrast:** Pure white (`#FFFFFF`) with crisp dark outline/shadow; highlight `1–2` keywords per beat in `#FFCC00`.
- **Captions:** Short chunks (2–4 words), spring pop-in, exact alignment with voiceover transients.

## 6. Audio Mastering & Sync
- **Voiceover (ElevenLabs / Speech):** Hero track at `100%` loudness/clarity; trim awkward pauses.
- **Music (BGM):** Duck to `10–15%` under speech; subtle swell on hooks/reveals.
- **SFX Layering:** Trigger `whoosh` on cuts/slides, `pop` on captions/stickers, `riser` into reveals, and crisp hits on beat drops—exact frame sync.
- **Missing SFX Fallback:** If an SFX file is missing, log it in `CONTEXT.md` and use a clean cut or subtle fade instead of silence/crash errors.

## 7. Engine Rules (Remotion / GSAP / Three.js)
- Deterministic frame-based math (`useCurrentFrame`, `interpolate`, `spring`) so exports never drift.
- Keep `public/assets/projects/<project>/` source files untouched; write outputs to `out/<project>.mp4`.
- If a reference asset or SFX file is missing, log it in `CONTEXT.md` instead of silently failing.

## 8. Hard Do-Nots
- No static slides, no wall-of-text captions, no off-topic meme spam.
- No clipping audio, harsh neon clashes, or unverified third-party media assumptions.

## 9. 3D Cinematic & VFX Pass (Hero Scenes Only)
Use `@remotion/three` + `@react-three/drei` for 3D logo reveals, phone mockups, and OTT cards:
- **PBR Materials:** `MeshStandardMaterial` / `MeshPhysicalMaterial` (calibrated roughness, metalness, clearcoat).
- **Soft Shadows:** `shadows="percentage"` on `<ThreeCanvas>` (avoid deprecated `PCFSoftShadowMap`) with crisp directional sun shadows (`1024×1024`, `shadow-normalBias={0.03}`).
- **HDRI Lighting:** `<Environment preset="studio" />` (or local `.hdr` in `public/assets/common/`) for realistic reflections.
- **Planar Reflections:** `MeshReflectorMaterial` on glossy dark floors where appropriate.
- **Volumetric Fog:** Lightweight `<fogExp2 />` + layered soft glow cones/planes for depth.
- **Particles:** Deterministic frame-driven `Points` (subtle dust, sparks, or bokeh; never random per render).
- **Color Grading:** ACES Filmic tone mapping + subtle bloom/vignette, finalized with crisp contrast in FFmpeg export.
- **Offline / Headless Fallback:** Use a local `.hdr` or static studio gradient fallback if `<Environment preset="studio"/>` or `MeshReflectorMaterial` fails or hits GPU memory limits in headless renders.
- **Draft Renders:** Use lower-res previews or `--concurrency` flags before final `out/<project>.mp4` export.
- **Rule:** Keep 3D scenes focused on 2–4s hero beats so render time stays fast on local hardware.

## 10. Learned Production & Quality Rules (Always Apply Automatically)
These rules capture every user correction from completed edits (`chalchitra`, `knife-brows`). Apply them **by default on every new video** — even from a brand-new account/session — without waiting to be reminded:

### A. Lighting, Color & Clutter Control
- **Default to Bright, Clear Daylight:** Unless the user explicitly requests dark/noir mood, use a bright sunlit sky dome (blue → soft sky → golden cream horizon with a visible sun disc & halo), `hemisphereLight` sky/ground bounce, light airy horizon fog, and a warm directional sun key casting **crisp diagonal shadows** across a lighter road/ground so shadows read clearly.
- **Keep Grade Clean:** Keep `vignetteOpacity <= 0.16` on daylight scenes, no harsh RGB/neon clashes, and no crushed blacks. (Use `editorialDark` only for sleek dark UI/app promo reels.)
- **Crystal-Clear Buildings ("Ghar"):** Paint architecture in bright sunlit cream-sandstone, warm terracotta, and slate-blue facades with reflective sky-blue glass windows, limestone parapets, and rooftop water tanks — never dark near-black boxes blending into the sky.
- **Zero Extra Clutter:** Do not add rain particles, floating ember clouds, night volumetric lamp cones, dark background silhouette slabs, motion-blur streak overlays, or heavy film grain unless specifically requested for the scene mood.

### B. Dense Pixel / Voxel Craft & Character Quality
- **Never Ship Plain Big Boxes:** Pair layered stepped geometry with crisp **`NearestFilter`, `generateMipmaps = false`** `DataTexture`s (`voxelTextures.ts`) for sharp shaded pixel detail at near-zero GPU cost.
- **Use `THREE.InstancedMesh` for Repeated Voxels:** Batch dense pixel shapes (e.g., `17×14` shaded glossy pixel hearts with specular highlight + rim + shadow bevel, `PIXEL_DISC_13` sun/moon + outer corona) into 1–2 draw calls to hold smooth `30fps`.
- **Alive Hero & Female Characters:**
  - **Male Hero:** 4-tier stepped hair bangs/crown + sideburns, sculpted jaw/beard, structured collar/lapels, pocket square, gold watch, belt buckle & loops, trouser crease, sneaker sole/toe-cap/laces.
  - **Female Hero:** Curved dark eyebrows, eyeliner wings, glossy eye catchlights, warm smiling rose-pink lips, ruby bindi, rosy blush, dangling gold-pearl Jhumka earrings, layered hair volume + fringe, stacked twin bangles, 3-spike gem tiara, and 3-tier embroidered gown.
  - **Idle Life:** Add subtle torso breathing, slight head turn, and periodic micro-blink on all main characters.
- **Articulated Humans for Action:** When people run, flee, or fall, ALWAYS build articulated limbs (hip-pivoted legs w/ knee bend & sneakers, shoulder-pivoted arms, visible neck, tapered jacket torso, wide startled eyes, shouting mouth, sweat drop) — never tip a stiff rectangular block.
- **True Shapes & Clean Framing:**
  - Render planets/Earth as **true round 3D `sphereGeometry` globes** (tilted axis, drifting cloud puffs, soft atmosphere aura) — never leave them as square cubes.
  - Keep hero props **proportionate** (never oversized blocking the frame) and **avoid floating torus rings** around hearts/globes unless asked.
  - Never let props (blades, pillars, heads) collide with top captions or clip characters off the 9:16 left/right edges.

### C. Story Action, Zero Repetition & Camera Choreography
- **Literal Word-to-Visual Sync:** Every sung/spoken line must show its literal action on the exact beat/transient (FFmpeg-extracted bass envelope & kick frames). Example: *"kabje dilaan pe"* → golden pillars slam & squeeze inward, vertical prison bars drop, horizontal clamps slide shut, and a 3D golden padlock snaps closed with sparks.
- **ZERO Duplicate / Copy-Paste Scenes:** Every beat across the entire timeline — both consecutive shots (e.g. `6–8.5s` vs `8.5–11.8s`) AND repeated chorus/drop sections (e.g. `3–11s` vs `15–22s`) — MUST have a **unique scene, staging, props, and camera angle** (e.g. eye-level 1-on-1 showdown → bird's-eye town-square radial evacuation → vault cage → golden gate → daylight skyline).
- **Vehicle & Road Realism:** Never scroll the road backward under a stationary skewed car. Lock the road, divider dashes, lane edge lines, and buildings in **world space**; drive the car straight down its **own lane** (clear of the center yellow line) with nose/headlights forward, exact terrain-height contact under all 4 tires, true rolling-without-slipping wheel spin (`-dist / wheelRadius`), and a wide rear-quarter chase camera showing the whole vehicle inside 9:16.
- **4-Act Camera Arc (1080×1920, 30fps):**
  1. **Hook (0–6s):** Push-in on hero/hook props → snappy beat-matched cut.
  2. **Build (6–15s):** Alternate eye-level showdown, high-angle wide plaza/skyline, and vehicle chase tracking.
  3. **Drop / Peak (15–25s):** Dynamic orbit + subtle dolly-zoom FOV punch + clean peak-only micro-shake (`beatPulse > 0.72`).
  4. **Outro (25–34s):** Smooth safe-zone pull-back leaving clean headroom for text/credits.

### D. Dialogue, Assets, Audio & Performance Hygiene
- **Two-Way Dialogue Reels:** Show persistent distinct speaker avatars inside safe zones; scale/highlight the active speaker, dim inactive speaker (`0.65`), and sync subtle pulse/lip motion to speech windows.
- **Single Source of Truth for Folders:**
  - Raw user media (untouched) → `public/assets/projects/<project>/`
  - FFmpeg-prepped clips & normalized BGM/audio → `public/assets/prep/<project>/`
  - API-fetched `sfx`, `gifs`, `avatars`, `anime` → `public/assets/common/` via **`src/lib/apiAssets.ts`**
  - Filters, vignette, grain → **`src/lib/filters.ts`** only (no inline one-off CSS filter strings)
- **Audio Prep Before Wiring:** Always run `ffprobe` + `volumedetect` on raw voiceover/BGM first; trim BGM cleanly to exact composition duration with smooth fade-in/out and headroom (`-1 dB`), duck dynamically (`0.12–0.14` speech / `0.18–0.20` pause), and avoid trailing blank tail frames.
- **Exclude Bad Frames:** Screen out personal leaks (Gmail/notifications), app errors ("Change server"), and stock-watermarked images.
- **30 FPS & Headless Safety:** Animate strictly via `useCurrentFrame()` (never `useFrame()`), keep `durationInFrames` on `<ThreeCanvas>`, `dpr={1}`, `antialias: false`, `64px` `<Environment>`, precomputed terrain in `useMemo`. On Windows, pass local Chrome with `--chrome-mode=chrome-for-testing` when rendering Remotion previews.

### E. Mandatory Verification & Reply Format
- Before finishing any edit: run `npm run lint` (`eslint src && tsc`), render short targeted preview clips/stills for every changed scene, and **visually inspect** frames with `read_file` to fix cropping, dark exposure, collisions, or floating parts.
- Reply in **short, direct bullet points only** with clickable `file:///` links.

## 11. Reusable New-Video Prompt Template (Copy-Paste on Any Account)
```text
New project: <project-name>
1. Read style.md (including Section 10 Learned Rules) and CONTEXT.md first.
2. Check public/assets/projects/<project>/ for ref/, voice/, video/, images/, logos/.
3. Story / Concept: <paste 1–5 line story or note "follow ref video pacing & style">.
4. Follow Section 10 automatically: bright clear daylight lighting & crisp shadows (unless dark requested), dense voxel/pixel art (instanced, zero flat boxes, articulated humans, round globes, zero clutter/rings), unique scene & camera angle per beat (no duplicates), static world-space road for vehicles, exact word-to-beat sync, safe zones, ffprobe/volumedetect audio prep, and apiAssets.ts/filters.ts rules.
5. Verify with npm run lint + targeted preview renders/stills, visually inspect them, update CONTEXT.md, and reply in short bullets only.
```