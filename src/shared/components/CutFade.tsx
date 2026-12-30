import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { EDITORIAL_COLORS } from "../constants";

export const CutFade: React.FC<{ frames?: number; color?: string }> = ({
  frames = 6,
  color = EDITORIAL_COLORS.bgDeep,
}) => {
  const frame = useCurrentFrame();
  if (frame > frames) return null;
  const opacity = interpolate(frame, [0, frames], [0.22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        opacity,
        pointerEvents: "none",
        zIndex: 85,
      }}
    />
  );
};
