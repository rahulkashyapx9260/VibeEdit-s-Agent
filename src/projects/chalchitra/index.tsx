import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { AudioLayer, CutFade } from "../../shared/components";
import { FILTER_PRESETS, getFilmGrainStyle, getVignetteStyle } from "../../lib/filters";
import { ChalchitraBg, Hero3DReveal, KineticCaptions } from "./components";
import {
  ASSETS,
  AUDIO_CONFIG,
  CHALCHITRA_DURATION_FRAMES,
  COLORS,
  SFX_CUES,
  getVoiceAmplitude,
} from "./config";
import {
  SceneCTA,
  SceneChalchitraCounter,
  SceneChalchitraPitch1,
  SceneHook,
  ScenePaidVillain1,
  SceneStandoff2,
  SceneWalkthrough,
} from "./scenes";

// Main Composition: ChalchitraPromo (2411 frames @ 30fps, 1080x1920)
export const ChalchitraPromo: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgDeep,
        filter: FILTER_PRESETS.editorialDark.css,
      }}
    >
      <AudioLayer
        voiceoverSrc={ASSETS.voiceover}
        durationInFrames={CHALCHITRA_DURATION_FRAMES}
        audioConfig={AUDIO_CONFIG}
        sfxCues={SFX_CUES}
        getSpeechAmplitude={getVoiceAmplitude}
      />

      <Sequence durationInFrames={147} name="01 Hook - SRK & Viewer">
        <SceneHook />
      </Sequence>

      <Sequence from={147} durationInFrames={222} name="02 Chalchitra & King Poster">
        <SceneChalchitraPitch1 />
      </Sequence>

      <Sequence from={369} durationInFrames={243} name="03 Other OTTs Villain 1">
        <ScenePaidVillain1 />
      </Sequence>

      <Sequence from={612} durationInFrames={360} name="04 Chalchitra Counter + Anime/Live">
        <SceneChalchitraCounter />
      </Sequence>

      <Sequence from={972} durationInFrames={285} name="05 VS Clash Standoff">
        <SceneStandoff2 />
      </Sequence>

      <Sequence from={1257} durationInFrames={117} name="06 3D Hero Reveal">
        <ChalchitraBg tone="host" />
        <Hero3DReveal />
        <CutFade frames={7} />
      </Sequence>

      <Sequence from={1374} durationInFrames={594} name="07 Walkthrough + Tennis + 4K DL">
        <SceneWalkthrough />
      </Sequence>

      <Sequence from={1968} durationInFrames={443} name="08 CTA & End Card Hold">
        <SceneCTA />
      </Sequence>

      <KineticCaptions />
      <div style={getVignetteStyle(FILTER_PRESETS.editorialDark.vignetteOpacity)} />
      <div style={getFilmGrainStyle(0.032)} />
    </AbsoluteFill>
  );
};
