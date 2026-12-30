import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { API_AUDIO_PATHS } from "../../lib/apiAssets";
import { FILTER_PRESETS, getVignetteStyle } from "../../lib/filters";
import {
  KB_AUDIO,
  KB_COLORS,
  KB_CUT_FRAMES,
  KB_DROP_FRAME,
  KB_FONTS,
  KB_SFX_CUES,
  SAFE_ZONE,
} from "./config";
import { VoxelTextOverlay } from "./VoxelText";
import { VoxelWorld } from "./VoxelWorld";

/** Action-synced SFX layer strictly powered by Openverse API manifests (src/lib/apiAssets.ts) */
const KnifeBrowsSfxLayer: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      {KB_SFX_CUES.map((cue) => {
        const durFrames = Math.max(4, Math.round(cue.maxSec * fps));
        const tailLen = Math.min(8, Math.max(2, Math.floor(durFrames / 3)));
        const src = staticFile(API_AUDIO_PATHS.sfx[cue.kind]);
        const inner = (
          <Audio
            src={src}
            playbackRate={cue.rate}
            volume={(lf) => {
              const tail = interpolate(lf, [durFrames - tailLen, durFrames], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return cue.volume * tail;
            }}
          />
        );
        return cue.frame === 0 ? (
          <Sequence key={cue.id} durationInFrames={durFrames} name={`SFX ${cue.id}`}>
            {inner}
          </Sequence>
        ) : (
          <Sequence key={cue.id} from={cue.frame} durationInFrames={durFrames} name={`SFX ${cue.id}`}>
            {inner}
          </Sequence>
        );
      })}
    </>
  );
};

const BeatFlash: React.FC = () => {
  const frame = useCurrentFrame();
  const nearCut = KB_CUT_FRAMES.find((c) => frame >= c && frame < c + 7);
  if (nearCut !== undefined) {
    const lf = frame - nearCut;
    const isDrop = nearCut === KB_DROP_FRAME;
    const sweepX = interpolate(lf, [0, 7], [-110, 110], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const opacity = interpolate(lf, [0, 2, 7], [0, isDrop ? 0.3 : 0.16, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ pointerEvents: "none", zIndex: 50, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            top: "-10%",
            bottom: "-10%",
            left: `${sweepX}%`,
            width: "50%",
            rotate: "-10deg",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255, 246, 214, 0.72) 50%, transparent 100%)",
            opacity,
          }}
        />
      </AbsoluteFill>
    );
  }
  return null;
};

export const KnifeBrowsEdit: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#7ab8f5",
        filter: FILTER_PRESETS.knifeBrowsCinema.css,
      }}
    >
      {KB_AUDIO.available && <Audio src={KB_AUDIO.src} volume={KB_AUDIO.volume} />}
      <KnifeBrowsSfxLayer />

      <VoxelWorld />
      <VoxelTextOverlay />

      <div
        style={{
          position: "absolute",
          top: SAFE_ZONE.top,
          left: SAFE_ZONE.left,
          padding: "8px 18px",
          borderRadius: 999,
          backgroundColor: "rgba(255, 252, 245, 0.88)",
          border: `1.5px solid ${KB_COLORS.amber}`,
          fontFamily: KB_FONTS.display,
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: "0.08em",
          color: "#1a2433",
          zIndex: 40,
        }}
      >
        KNIFE BROWS • DHANDA NYOLIWALA
      </div>

      <BeatFlash />
      <div style={getVignetteStyle(FILTER_PRESETS.knifeBrowsCinema.vignetteOpacity)} />
    </AbsoluteFill>
  );
};
