import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FILTER_PRESETS } from "../../lib/filters";
import { EDITORIAL_COLORS, FONTS } from "../constants";
import { IconLock } from "./Icons";

export const LogoChip: React.FC<{
  src: string;
  label: string;
  bg?: string;
  delay?: number;
  size?: number;
  locked?: boolean;
  fullBleed?: boolean;
}> = ({
  src,
  label,
  bg = "#F7F5F0",
  delay = 0,
  size = 148,
  locked = false,
  fullBleed = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 13, stiffness: 210, mass: 0.7 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 9,
        scale: String(interpolate(pop, [0, 1], [0.55, 1])),
        opacity: interpolate(pop, [0, 0.3], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 30,
          backgroundColor: bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: fullBleed ? 0 : 16,
          overflow: "hidden",
          boxShadow: locked
            ? `0 14px 32px rgba(0,0,0,0.55), 0 0 0 3px ${EDITORIAL_COLORS.rust}`
            : "0 14px 32px rgba(0,0,0,0.48), 0 0 0 1.5px rgba(245,241,232,0.2)",
          position: "relative",
        }}
      >
        <Img
          src={src}
          style={{
            width: "100%",
            height: "100%",
            objectFit: fullBleed ? "cover" : "contain",
            filter: locked ? FILTER_PRESETS.lockedDim.css : FILTER_PRESETS.none.css,
          }}
        />
        {locked && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(18, 12, 12, 0.45)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 14px",
                borderRadius: 999,
                backgroundColor: EDITORIAL_COLORS.rust,
                color: EDITORIAL_COLORS.ivory,
                fontFamily: FONTS.display,
                fontSize: 18,
                fontWeight: 900,
              }}
            >
              <IconLock size={16} color={EDITORIAL_COLORS.ivory} />
              <span>PAID</span>
            </div>
          </div>
        )}
      </div>
      <span
        style={{
          fontFamily: FONTS.sans,
          fontSize: 20,
          fontWeight: 700,
          color: locked ? "#E2A6A0" : EDITORIAL_COLORS.ivory,
        }}
      >
        {label}
      </span>
    </div>
  );
};
