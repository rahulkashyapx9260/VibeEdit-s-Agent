import React from "react";
import { EDITORIAL_COLORS, FONTS } from "../constants";

export const FeatureBadge: React.FC<{
  icon: React.ReactNode;
  label: string;
  accent?: string;
}> = ({ icon, label, accent = EDITORIAL_COLORS.ivory }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      padding: "10px 20px",
      borderRadius: 999,
      backgroundColor: "rgba(27, 29, 36, 0.92)",
      border: `1.5px solid ${accent}`,
      color: EDITORIAL_COLORS.ivory,
      fontFamily: FONTS.sans,
      fontSize: 22,
      fontWeight: 800,
      letterSpacing: "0.04em",
      boxShadow: "0 10px 26px rgba(0,0,0,0.42)",
    }}
  >
    {icon}
    <span>{label}</span>
  </div>
);
