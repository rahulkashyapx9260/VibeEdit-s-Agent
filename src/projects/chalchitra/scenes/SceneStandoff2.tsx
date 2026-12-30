import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CutFade, IconCheck, IconLive, IconLock, IconShield } from "../../../shared/components";
import { ChalchitraBg, TwoSpeakerDock, VsBadge } from "../components";
import { ASSETS, COLORS, FONTS, SAFE_ZONE } from "../config";

// =========================================================================
// Scene 5: 32.40s - 41.90s (frames 972 - 1257) — Dramatic VS Split Standoff
// =========================================================================
export const SceneStandoff2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const subtleShake = frame < 10 || (frame > 96 && frame < 106) ? Math.sin(frame * 2.2) * 7 : 0;
  const zoom = interpolate(frame, [0, 285], [1.0, 1.04]);
  const callPop = spring({
    frame: Math.max(0, frame - 150),
    fps,
    config: { damping: 14, stiffness: 220 },
  });

  return (
    <AbsoluteFill style={{ translate: `${subtleShake}px 0px` }}>
      <ChalchitraBg tone="paid" />
      <TwoSpeakerDock activeRole="paid" />

      <div
        style={{
          position: "absolute",
          top: 400,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 30,
          scale: String(zoom),
        }}
      >
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 54,
            fontWeight: 900,
            color: COLORS.ivory,
            textAlign: "center",
            display: "flex",
            alignItems: "center",
            gap: 18,
          }}
        >
          <span style={{ color: COLORS.sage }}>CHALCHITRA</span>
          <VsBadge size={66} />
          <span style={{ color: COLORS.rust }}>PAID OTTs</span>
        </div>

        {/* Full-stage VS showdown cards with diagonal tension */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, width: "100%" }}>
          <div
            style={{
              flex: 0.96,
              padding: "28px 20px",
              borderRadius: 26,
              backgroundColor: "rgba(25, 32, 31, 0.86)",
              border: `2px solid ${COLORS.sage}`,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              opacity: 0.72,
              rotate: "-1.5deg",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Img src={ASSETS.apiAvatarChalchitra} style={{ width: 46, height: 46, borderRadius: "50%", objectFit: "cover", border: `1.5px solid ${COLORS.sage}` }} />
              <span style={{ fontFamily: FONTS.display, fontSize: 26, fontWeight: 900, color: COLORS.sage }}>
                FREE APP
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: COLORS.ivory, fontFamily: FONTS.sans, fontSize: 22, fontWeight: 700 }}>
              <IconCheck size={20} color={COLORS.sage} /> All OTTs Free
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: COLORS.ivory, fontFamily: FONTS.sans, fontSize: 22, fontWeight: 700 }}>
              <IconShield size={20} color={COLORS.sage} /> Zero Ads
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: COLORS.ivory, fontFamily: FONTS.sans, fontSize: 22, fontWeight: 700 }}>
              <IconLive size={20} color={COLORS.sage} /> Live Sports
            </div>
          </div>

          <div
            style={{
              flex: 1.15,
              padding: "30px 22px",
              borderRadius: 26,
              backgroundColor: "rgba(44, 24, 26, 0.96)",
              border: `3px solid ${COLORS.goldAccent}`,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              boxShadow: "0 24px 60px rgba(0,0,0,0.68)",
              rotate: "1.5deg",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Img src={ASSETS.apiAvatarOtherOtt} style={{ width: 46, height: 46, borderRadius: "50%", objectFit: "cover", border: `1.5px solid ${COLORS.rust}` }} />
              <span style={{ fontFamily: FONTS.display, fontSize: 26, fontWeight: 900, color: COLORS.rust }}>
                OTHER OTTs
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: COLORS.ivory, fontFamily: FONTS.sans, fontSize: 22, fontWeight: 700 }}>
              <IconLock size={20} color={COLORS.rust} /> Separate Plans
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: COLORS.ivory, fontFamily: FONTS.sans, fontSize: 22, fontWeight: 700 }}>
              <IconLock size={20} color={COLORS.rust} /> Monthly Fees
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: COLORS.ivory, fontFamily: FONTS.sans, fontSize: 22, fontWeight: 700 }}>
              <IconLock size={20} color={COLORS.rust} /> Ads on Basic
            </div>
          </div>
        </div>

        <div
          style={{
            padding: "20px 36px",
            borderRadius: 20,
            backgroundColor: "rgba(38, 22, 24, 0.94)",
            border: `2px solid ${COLORS.rust}`,
            fontFamily: FONTS.display,
            fontSize: 38,
            fontWeight: 900,
            color: COLORS.goldAccent,
            textAlign: "center",
            scale: String(frame >= 150 ? interpolate(callPop, [0, 1], [1.22, 1]) : 1),
          }}
        >
          {frame < 95
            ? "\"PEHLE SUBSCRIPTION LE!\""
            : frame < 185
            ? "\"ABHI TAK YAHIN KHADA HAI?\""
            : "\"BINA PAY KUCH NAHI!\""}
        </div>
      </div>
      <CutFade frames={6} />
    </AbsoluteFill>
  );
};
