import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CutFade, IconLock, LogoChip } from "../../../shared/components";
import { FILTER_PRESETS } from "../../../lib/filters";
import { ChalchitraBg, TwoSpeakerDock } from "../components";
import { ASSETS, COLORS, FONTS, SAFE_ZONE } from "../config";

// =========================================================================
// Scene 3: 12.30s - 20.40s (frames 369 - 612) — Person 2: Other OTTs Villain #1
// =========================================================================
export const ScenePaidVillain1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const subtleShake = frame < 12 ? Math.sin(frame * 2.1) * 8 : 0;
  const stampPop = spring({
    frame: Math.max(0, frame - 90),
    fps,
    config: { damping: 13, stiffness: 220 },
  });

  const driftA = Math.sin(frame * 0.03) * 14;
  const driftB = Math.cos(frame * 0.025) * 16;

  return (
    <AbsoluteFill style={{ translate: `${subtleShake}px 0px` }}>
      <ChalchitraBg tone="paid" />
      {/* Depth-layered muted parallax anime posters behind the paywall */}
      <div
        style={{
          position: "absolute",
          left: -18,
          top: 470 + driftA,
          width: 240,
          height: 360,
          borderRadius: 22,
          overflow: "hidden",
          border: `1.5px solid ${COLORS.borderSoft}`,
          opacity: 0.24,
          rotate: "-9deg",
          filter: FILTER_PRESETS.paywallMuted.css,
        }}
      >
        <Img src={ASSETS.apiAnime1} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div
        style={{
          position: "absolute",
          right: 118,
          bottom: 380 + driftB,
          width: 230,
          height: 345,
          borderRadius: 22,
          overflow: "hidden",
          border: `1.5px solid ${COLORS.borderSoft}`,
          opacity: 0.22,
          rotate: "8deg",
          filter: FILTER_PRESETS.paywallMuted.css,
        }}
      >
        <Img src={ASSETS.apiAnime4} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <TwoSpeakerDock activeRole="paid" />

      <div
        style={{
          position: "absolute",
          top: 390,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 28,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 58,
            fontWeight: 900,
            color: COLORS.ivory,
            textAlign: "center",
            lineHeight: 1.05,
          }}
        >
          PEHLE <span style={{ color: COLORS.rust }}>SUBSCRIPTION</span>
          <br />
          KHAREED!
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px 38px",
          }}
        >
          <LogoChip src={ASSETS.logoNetflix} label="Netflix • Paid" delay={4} size={182} locked />
          <LogoChip src={ASSETS.logoPrime} label="Prime Video • Paid" delay={9} size={182} locked />
          <LogoChip src={ASSETS.logoHotstar} label="JioHotstar • Paid" delay={14} size={182} fullBleed locked />
          <LogoChip src={ASSETS.logoSonyLiv} label="Sony LIV • Paid" delay={19} size={182} fullBleed locked />
        </div>

        {frame >= 90 && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: "16px 34px",
              borderRadius: 18,
              border: `3px solid ${COLORS.rust}`,
              backgroundColor: "rgba(38, 22, 24, 0.94)",
              fontFamily: FONTS.display,
              fontSize: 40,
              fontWeight: 900,
              color: COLORS.ivory,
              rotate: "-2.5deg",
              scale: String(interpolate(stampPop, [0, 1], [1.45, 1])),
              opacity: stampPop,
              boxShadow: "0 18px 46px rgba(0,0,0,0.65)",
            }}
          >
            <IconLock size={34} color={COLORS.rust} />
            <span>
              NO PAY = <span style={{ color: COLORS.goldAccent }}>NO PLAY</span>
            </span>
          </div>
        )}
      </div>
      <CutFade frames={6} />
    </AbsoluteFill>
  );
};
