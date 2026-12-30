import React from "react";
import { Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import type { ProjectAudioConfig, SfxCue } from "../types";

export interface AudioLayerProps {
  voiceoverSrc: string;
  durationInFrames: number;
  audioConfig: ProjectAudioConfig;
  sfxCues: SfxCue[];
  /** Optional 0..1 amplitude envelope for dynamic BGM ducking (lower during speech, gently lifted in pauses) */
  getSpeechAmplitude?: (frame: number) => number;
}

export const AudioLayer: React.FC<AudioLayerProps> = ({
  voiceoverSrc,
  durationInFrames,
  audioConfig,
  sfxCues,
  getSpeechAmplitude,
}) => {
  const { fps } = useVideoConfig();

  return (
    <>
      {!audioConfig.splitVoices.enabled ? (
        <Audio src={voiceoverSrc} volume={1} />
      ) : (
        <>
          {audioConfig.splitVoices.tracks.map((track) => (
            <Sequence key={track.label} from={track.from} name={track.label}>
              <Audio src={staticFile(track.path)} volume={1} />
            </Sequence>
          ))}
        </>
      )}

      {audioConfig.bgm.available && (
        <Audio
          src={staticFile(audioConfig.bgm.path)}
          loop
          volume={(f) => {
            const speechVol = audioConfig.bgm.volumeUnderSpeech;
            const pauseVol = audioConfig.bgm.volumeInPause ?? speechVol;
            const amp = getSpeechAmplitude ? getSpeechAmplitude(f) : 1;
            // Smoothly duck toward speechVol when voice energy is present, lift toward pauseVol in pauses
            const duckedBase = interpolate(amp, [0, 0.25], [pauseVol, speechVol], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const fadeIn = interpolate(
              f,
              [0, audioConfig.bgm.fadeInFrames],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            const fadeOut = interpolate(
              f,
              [durationInFrames - audioConfig.bgm.fadeOutFrames, durationInFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return duckedBase * fadeIn * fadeOut;
          }}
        />
      )}

      {sfxCues.map((cue) => {
        const sfx = audioConfig.sfx[cue.kind];
        if (!sfx.available) return null;
        const durFrames = Math.max(4, Math.round(sfx.maxSec * fps));
        const tailLen = Math.min(8, Math.max(2, Math.floor(durFrames / 3)));
        return (
          <Sequence
            key={cue.id}
            from={cue.frame}
            durationInFrames={durFrames}
            name={`SFX ${cue.kind}`}
          >
            <Audio
              src={staticFile(sfx.path)}
              volume={(lf) => {
                const tail = interpolate(lf, [durFrames - tailLen, durFrames], [1, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return sfx.volume * tail;
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};
