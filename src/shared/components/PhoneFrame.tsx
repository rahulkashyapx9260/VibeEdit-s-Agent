import React from "react";
import { EDITORIAL_COLORS } from "../constants";

export const PhoneFrame: React.FC<{
  children: React.ReactNode;
  width?: number;
  height?: number;
  rotateDeg?: number;
  scale?: number;
  translateY?: number;
  accent?: string;
}> = ({
  children,
  width = 450,
  height = 904,
  rotateDeg = 0,
  scale = 1,
  translateY = 0,
  accent = EDITORIAL_COLORS.borderStrong,
}) => (
  <div
    style={{
      width,
      height,
      borderRadius: 50,
      padding: 10,
      background:
        "linear-gradient(155deg, rgba(245,241,232,0.28), #24262D 45%, #16181E 100%)",
      boxShadow: `0 32px 76px rgba(0,0,0,0.72), 0 0 0 1px ${accent}`,
      rotate: `${rotateDeg}deg`,
      scale: String(scale),
      translate: `0px ${translateY}px`,
      position: "relative",
      flexShrink: 0,
    }}
  >
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 40,
        overflow: "hidden",
        backgroundColor: "#000",
        position: "relative",
      }}
    >
      {children}
      <div
        style={{
          position: "absolute",
          top: 12,
          left: "50%",
          marginLeft: -44,
          width: 88,
          height: 20,
          borderRadius: 999,
          backgroundColor: "rgba(0,0,0,0.88)",
          border: "1px solid rgba(255,255,255,0.10)",
        }}
      />
    </div>
  </div>
);
