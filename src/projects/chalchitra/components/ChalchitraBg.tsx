import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS } from "../config";

export const ChalchitraBg: React.FC<{
  tone?: "neutral" | "chalchitra" | "paid" | "host";
}> = ({ tone = "neutral" }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame * 0.015) * 28;
  const beamShift = Math.cos(frame * 0.012) * 5;

  const topWash =
    tone === "chalchitra"
      ? "rgba(94, 163, 132, 0.16)"
      : tone === "paid"
      ? "rgba(196, 91, 79, 0.18)"
      : tone === "host"
      ? "rgba(212, 175, 55, 0.13)"
      : "rgba(168, 163, 154, 0.10)";

  const bottomWash =
    tone === "chalchitra"
      ? "rgba(168, 43, 54, 0.14)"
      : tone === "paid"
      ? "rgba(56, 48, 52, 0.25)"
      : "rgba(168, 43, 54, 0.12)";

  const specks = [
    { x: 14, y: 24, s: 5, sp: 0.4 },
    { x: 76, y: 18, s: 7, sp: 0.25 },
    { x: 64, y: 58, s: 4, sp: 0.5 },
    { x: 22, y: 74, s: 6, sp: 0.3 },
    { x: 82, y: 68, s: 5, sp: 0.35 },
    { x: 42, y: 84, s: 4, sp: 0.45 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDeep, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(170deg, #16181D 0%, #101115 48%, #0C0D10 100%)",
        }}
      />
      {/* Subtle diagonal cinema spotlight beam */}
      <div
        style={{
          position: "absolute",
          top: -260,
          left: tone === "chalchitra" ? "6%" : tone === "paid" ? "44%" : "22%",
          width: 440,
          height: 1700,
          background: `linear-gradient(180deg, ${topWash} 0%, transparent 78%)`,
          rotate: `${(tone === "paid" ? 14 : -14) + beamShift}deg`,
          opacity: 0.72,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -220 + drift,
          right: -180,
          width: 860,
          height: 860,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${topWash} 0%, transparent 72%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -240 - drift,
          left: -180,
          width: 840,
          height: 840,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${bottomWash} 0%, transparent 72%)`,
        }}
      />
      {/* Fine architectural grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(245,241,232,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(245,241,232,0.03) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />
      {/* Subtle floating warm depth bokeh */}
      {specks.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${p.x}%`,
            top: `${(p.y - (frame * p.sp * 0.04) + 100) % 100}%`,
            width: p.s,
            height: p.s,
            borderRadius: "50%",
            backgroundColor: COLORS.gold,
            opacity: 0.22,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 48% 45%, transparent 40%, rgba(0,0,0,0.68) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
