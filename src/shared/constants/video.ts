export const REELS_VIDEO_FORMAT = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

// Safe zones per style.md section 2
export const SAFE_ZONE = {
  top: 220,
  bottom: 320,
  right: 160,
  left: 52,
} as const;

export const FONTS = {
  display: '"Montserrat", "Poppins", "Segoe UI Black", "Arial Black", sans-serif',
  sans: '"Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
} as const;

// Classic editorial dark-cinema palette (no heavy RGB/neon)
export const EDITORIAL_COLORS = {
  bgDeep: "#0D0E11",
  bgSlate: "#15171C",
  bgCard: "#1B1D24",
  bgWarm: "#171412",
  ivory: "#F5F1E8",
  muted: "#A6A196",
  borderSoft: "rgba(245, 241, 232, 0.16)",
  borderStrong: "rgba(245, 241, 232, 0.30)",
  gold: "#D4AF37",
  goldAccent: "#FFCC00",
  goldSoft: "rgba(212, 175, 55, 0.18)",
  brandCrimson: "#A82B36",
  brandCrimsonSoft: "rgba(168, 43, 54, 0.24)",
  sage: "#5EA384",
  sageSoft: "rgba(94, 163, 132, 0.18)",
  rust: "#C45B4F",
  rustSoft: "rgba(196, 91, 79, 0.20)",
  white: "#FFFFFF",
} as const;
