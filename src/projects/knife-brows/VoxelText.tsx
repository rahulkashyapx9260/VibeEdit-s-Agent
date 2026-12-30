import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { KB_BEATS, KB_COLORS, KB_FONTS, SAFE_ZONE, VoxelBeat } from "./config";

const BlockLine: React.FC<{
  text: string;
  accentWord?: string;
  fontSize: number;
  delayFrames: number;
  localFrame: number;
  fps: number;
}> = ({ text, accentWord, fontSize, delayFrames, localFrame, fps }) => {
  const pop = spring({
    frame: Math.max(0, localFrame - delayFrames),
    fps,
    config: { damping: 11, stiffness: 240, mass: 0.6 },
  });

  const words = text.split(" ");
  return (
    <div
      style={{
        display: "flex",
        gap: 18,
        justifyContent: "center",
        flexWrap: "wrap",
        scale: String(interpolate(pop, [0, 1], [0.42, 1])),
        opacity: interpolate(pop, [0, 0.25], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: `0px ${interpolate(pop, [0, 1], [28, 0])}px`,
      }}
    >
      {words.map((w, i) => {
        const isAccent = accentWord && w.toUpperCase() === accentWord.toUpperCase();
        return (
          <span
            key={i}
            style={{
              fontFamily: KB_FONTS.voxel,
              fontSize,
              fontWeight: 900,
              letterSpacing: "0.06em",
              color: isAccent ? KB_COLORS.gold : KB_COLORS.ivory,
              // Chunky pixel-block extruded shadow matching reference voxel lettering
              textShadow:
                "0 6px 0 #07080C, 0 10px 0 #07080C, 6px 0 0 #07080C, -4px 0 0 #07080C, 0 -4px 0 #07080C, 0 18px 34px rgba(0,0,0,0.82)",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const VoxelTextOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beat: VoxelBeat | undefined = KB_BEATS.find(
    (b) => frame >= b.from && frame < b.from + b.duration
  );
  if (!beat) return null;

  const localFrame = frame - beat.from;
  const driftX = Math.sin(localFrame * 0.04) * 8;
  const exitScale = interpolate(
    localFrame,
    [beat.duration - 10, beat.duration],
    [1, 1.32],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const exitOpacity = interpolate(
    localFrame,
    [beat.duration - 8, beat.duration],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const topPos =
    beat.zone === "top"
      ? SAFE_ZONE.top + 48
      : beat.zone === "bottom"
      ? 1140
      : 680;

  return (
    <div
      style={{
        position: "absolute",
        top: topPos,
        left: SAFE_ZONE.left,
        right: SAFE_ZONE.right,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        rotate: `${beat.tiltDeg}deg`,
        translate: `${driftX}px 0px`,
        scale: String(exitScale),
        opacity: exitOpacity,
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      <BlockLine
        text={beat.line1}
        accentWord={beat.accentWord}
        fontSize={92}
        delayFrames={0}
        localFrame={localFrame}
        fps={fps}
      />
      <BlockLine
        text={beat.line2}
        accentWord={beat.accentWord}
        fontSize={74}
        delayFrames={10}
        localFrame={localFrame}
        fps={fps}
      />
    </div>
  );
};
