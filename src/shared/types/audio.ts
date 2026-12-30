export type SfxKind = "whoosh" | "pop" | "ding";

export interface SfxCue {
  id: string;
  frame: number;
  kind: SfxKind;
}

export interface SfxTrackConfig {
  available: boolean;
  path: string;
  volume: number;
  maxSec: number;
}

export interface BgmTrackConfig {
  available: boolean;
  path: string;
  volumeUnderSpeech: number;
  volumeInPause?: number;
  fadeInFrames: number;
  fadeOutFrames: number;
}

export interface SplitVoiceTrack {
  label: string;
  path: string;
  from: number;
}

export interface ProjectAudioConfig {
  bgm: BgmTrackConfig;
  sfx: Record<SfxKind, SfxTrackConfig>;
  splitVoices: {
    enabled: boolean;
    tracks: SplitVoiceTrack[];
  };
}
