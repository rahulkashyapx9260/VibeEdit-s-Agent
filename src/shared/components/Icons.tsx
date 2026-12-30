import React from "react";
import { EDITORIAL_COLORS, FONTS } from "../constants";

export type IconProps = { size?: number; color?: string; strokeWidth?: number };

export const IconTv: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2.5" />
    <path d="M17 2l-5 5-5-5" />
  </svg>
);

export const IconFilm: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <rect x="2.5" y="4" width="19" height="16" rx="2" />
    <path d="M7 4v16M17 4v16M2.5 9.5h4.5M2.5 14.5h4.5M17 9.5h4.5M17 14.5h4.5" />
  </svg>
);

export const IconDownload: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5" />
    <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
  </svg>
);

export const IconLive: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="2.2" fill={color} />
    <path d="M16.24 7.76a6 6 0 010 8.49M7.76 16.24a6 6 0 010-8.49" />
    <path d="M19.07 4.93a10 10 0 010 14.14M4.93 19.07a10 10 0 010-14.14" />
  </svg>
);

export const IconAnime: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3z" />
    <path d="M19 3v3M17.5 4.5h3" />
  </svg>
);

export const IconShield: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2.5l7.5 3.3v5.7c0 5.1-3.2 8.7-7.5 10-4.3-1.3-7.5-4.9-7.5-10V5.8L12 2.5z" />
    <path d="M8.8 12.2l2.2 2.2 4.4-4.4" />
  </svg>
);

export const IconGlobe: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9.5" />
    <path d="M2.5 12h19M12 2.5a14 14 0 010 19M12 2.5a14 14 0 000 19" />
  </svg>
);

export const IconLock: React.FC<IconProps> = ({
  size = 24,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2.2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="10.5" width="16" height="10.5" rx="2.5" />
    <path d="M8 10.5V7.5a4 4 0 018 0v3" />
    <circle cx="12" cy="15.8" r="1.2" fill={color} />
  </svg>
);

export const IconUserPlus: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9.5" cy="7.5" r="3.8" />
    <path d="M2.5 20a7 7 0 0114 0" />
    <path d="M19 8v6M16 11h6" />
  </svg>
);

export const IconRepeat: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 2l4 4-4 4" />
    <path d="M3 11V9a3 3 0 013-3h15" />
    <path d="M7 22l-4-4 4-4" />
    <path d="M21 13v2a3 3 0 01-3 3H3" />
  </svg>
);

export const IconComment: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.5 8.5 0 01-8.5 8.5 8.4 8.4 0 01-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 01-.9-3.8A8.5 8.5 0 0112.5 3H13a8.5 8.5 0 018 8.5z" />
  </svg>
);

export const IconSend: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 2L11 13" />
    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
);

export const IconCheck: React.FC<IconProps> = ({
  size = 24,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2.6,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7" />
  </svg>
);

export const IconStream: React.FC<IconProps> = ({
  size = 28,
  color = EDITORIAL_COLORS.ivory,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
    <polygon points="10,9 16,12 10,15" fill={color} stroke="none" />
  </svg>
);

/** Clean watermark-free vector NO ADS emblem (replaces shutterstock images (3).jpg) */
export const NoAdsBadge: React.FC<{ size?: number }> = ({ size = 128 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      backgroundColor: EDITORIAL_COLORS.ivory,
      border: `8px solid ${EDITORIAL_COLORS.brandCrimson}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      boxShadow: "0 18px 46px rgba(0,0,0,0.65)",
      overflow: "hidden",
    }}
  >
    <span
      style={{
        fontFamily: FONTS.display,
        fontSize: Math.round(size * 0.31),
        fontWeight: 900,
        color: "#111214",
        letterSpacing: "-0.04em",
      }}
    >
      ADS
    </span>
    <div
      style={{
        position: "absolute",
        width: size * 1.15,
        height: 9,
        backgroundColor: EDITORIAL_COLORS.brandCrimson,
        rotate: "-45deg",
      }}
    />
  </div>
);
