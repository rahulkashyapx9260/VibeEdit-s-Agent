import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CHALCHITRA_CAPTIONS, COLORS, FONTS, SAFE_ZONE } from "../config";

export const KineticCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const active = CHALCHITRA_CAPTIONS.find(
    (c) => currentSec >= c.startSec && currentSec <= c.endSec
  );
  if (!active) return null;

  const localFrame = Math.max(0, Math.round((currentSec - active.startSec) * fps));
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.55 },
  });
  const isFinal = active.id === "c38";
  const endFramesLeft = (active.endSec - currentSec) * fps;
  const exitOpacity = isFinal
    ? 1
    : interpolate(endFramesLeft, [0, 3], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const isSingleBig = active.words.length === 1 && active.words[0].length <= 6;
  const speakerAccent =
    active.speaker === "chalchitra"
      ? COLORS.sage
      : active.speaker === "paid"
      ? COLORS.rust
      : COLORS.gold;

  return (
    <div
      style={{
        position: "absolute",
        bottom: SAFE_ZONE.bottom + 24,
        left: SAFE_ZONE.left,
        right: SAFE_ZONE.right,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 60,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "10px 16px",
          padding: isSingleBig ? "16px 38px" : "13px 26px",
          borderRadius: 20,
          backgroundColor: "rgba(13, 14, 17, 0.90)",
          border: `1.5px solid ${COLORS.borderStrong}`,
          borderLeft: `5px solid ${speakerAccent}`,
          boxShadow: "0 16px 40px rgba(0,0,0,0.65)",
          scale: String(interpolate(pop, [0, 1], [0.84, 1])),
          translate: `0px ${interpolate(pop, [0, 1], [16, 0])}px`,
          opacity: exitOpacity,
          maxWidth: 860,
        }}
      >
        {active.words.map((word, idx) => {
          const isHighlight = active.highlights.includes(word);
          return (
            <span
              key={`${active.id}-${idx}`}
              style={{
                fontFamily: FONTS.display,
                fontSize: isSingleBig ? 80 : 54,
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                textTransform: "uppercase",
                color: isHighlight ? COLORS.goldAccent : COLORS.ivory,
                textShadow: "0 3px 14px rgba(0,0,0,0.8)",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
