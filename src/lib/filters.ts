import type React from "react";

/**
 * Reusable zero-API cinematic filter presets for VibeEdit's compositions.
 * Apply `filterPreset.css` on media containers or `<Video>` / `<Img>` elements,
 * and overlay `vignetteStyle` / `grainOverlayStyle` where subtle polish helps.
 */
export type FilterPresetName =
  | "none"
  | "editorialDark"
  | "warmCinema"
  | "tealContrast"
  | "crispShowcase"
  | "mutedNoir"
  | "vintageFade"
  | "paywallMuted"
  | "lockedDim"
  | "knifeBrowsCinema";

export interface FilterPreset {
  label: string;
  css: string;
  vignetteOpacity: number;
}

export const FILTER_PRESETS: Record<FilterPresetName, FilterPreset> = {
  none: {
    label: "Clean (No Filter)",
    css: "none",
    vignetteOpacity: 0,
  },
  editorialDark: {
    label: "Classic Editorial Dark",
    css: "contrast(1.08) saturate(0.88) brightness(0.96)",
    vignetteOpacity: 0.58,
  },
  warmCinema: {
    label: "Warm Cinema",
    css: "contrast(1.1) saturate(0.94) sepia(0.14) brightness(0.97)",
    vignetteOpacity: 0.52,
  },
  tealContrast: {
    label: "Deep Slate Contrast",
    css: "contrast(1.14) saturate(0.92) brightness(0.94) hue-rotate(-6deg)",
    vignetteOpacity: 0.62,
  },
  crispShowcase: {
    label: "Crisp App Showcase",
    css: "contrast(1.06) saturate(1.05) brightness(1.02)",
    vignetteOpacity: 0.32,
  },
  mutedNoir: {
    label: "Muted Noir",
    css: "grayscale(0.65) contrast(1.2) brightness(0.9)",
    vignetteOpacity: 0.72,
  },
  vintageFade: {
    label: "Vintage Fade",
    css: "contrast(0.94) brightness(1.04) saturate(0.8) sepia(0.18)",
    vignetteOpacity: 0.45,
  },
  paywallMuted: {
    label: "Paywall Muted",
    css: "grayscale(0.7)",
    vignetteOpacity: 0.4,
  },
  lockedDim: {
    label: "Locked OTT Dim",
    css: "grayscale(0.75) brightness(0.55)",
    vignetteOpacity: 0,
  },
  knifeBrowsCinema: {
    label: "Knife Brows Daylight Cinema",
    css: "contrast(1.06) saturate(1.1) brightness(1.06)",
    vignetteOpacity: 0.14,
  },
};

export const getVignetteStyle = (opacity = 0.55): React.CSSProperties => ({
  position: "absolute",
  inset: 0,
  pointerEvents: "none",
  background: `radial-gradient(ellipse at 50% 46%, transparent 42%, rgba(0, 0, 0, ${opacity}) 100%)`,
});

export const getFilmGrainStyle = (opacity = 0.045): React.CSSProperties => ({
  position: "absolute",
  inset: 0,
  pointerEvents: "none",
  opacity,
  backgroundImage:
    "repeating-radial-gradient(circle at 17% 32%, rgba(255,255,255,0.6) 0, rgba(0,0,0,0.4) 1px, transparent 2px)",
  backgroundSize: "6px 6px",
  mixBlendMode: "overlay",
});
