import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CutFade, LogoChip, PhoneFrame } from "../../../shared/components";
import { ChalchitraBg, TwoSpeakerDock, VirtualWaveHUD } from "../components";
import { ASSETS, COLORS, FONTS, SAFE_ZONE } from "../config";

// =========================================================================
// Scene 1: 0.00s - 4.90s (frames 0 - 147) — Hook with SRK photos + Home UI
// =========================================================================
export const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headPop = spring({ frame, fps, config: { damping: 14, stiffness: 200 } });
  const beat = frame < 48 ? 0 : frame < 92 ? 1 : 2;
  const beatPop = spring({
    frame: beat === 0 ? frame : beat === 1 ? frame - 48 : frame - 92,
    fps,
    config: { damping: 14, stiffness: 210 },
  });

  return (
    <AbsoluteFill>
      <ChalchitraBg tone="neutral" />
      <TwoSpeakerDock activeRole="viewer" />

      <div
        style={{
          position: "absolute",
          top: 374,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          scale: String(interpolate(headPop, [0, 1], [0.88, 1])),
          opacity: headPop,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 60,
            fontWeight: 900,
            color: COLORS.ivory,
            lineHeight: 1.04,
            letterSpacing: "-0.02em",
          }}
        >
          <span style={{ color: COLORS.goldAccent }}>SRK</span> KI LATEST MOVIE
          <br />
          FREE MEIN?
        </div>
      </div>

      {/* Beat 0: SRK cool sunglasses portrait */}
      {beat === 0 && (
        <div
          style={{
            position: "absolute",
            top: 540,
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 22,
          }}
        >
          <div
            style={{
              width: 540,
              height: 700,
              borderRadius: 34,
              overflow: "hidden",
              border: `3px solid ${COLORS.gold}`,
              boxShadow: "0 28px 72px rgba(0,0,0,0.72)",
              scale: String(interpolate(beatPop, [0, 1], [0.88, 1])),
            }}
          >
            <Img
              src={ASSETS.imgSrkCool}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top",
                scale: String(interpolate(frame, [0, 48], [1.0, 1.06])),
              }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                overflow: "hidden",
                border: `2px solid ${COLORS.gold}`,
                backgroundColor: "#1A1C22",
              }}
            >
              <Img
                src={ASSETS.apiAvatarViewer}
                alt="Viewer"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <VirtualWaveHUD color={COLORS.gold} label="VIEWER REQUEST" />
          </div>
        </div>
      )}

      {/* Beat 1: SRK blazer portrait + OTT badges */}
      {beat === 1 && (
        <div
          style={{
            position: "absolute",
            top: 540,
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              width: 520,
              height: 590,
              borderRadius: 34,
              overflow: "hidden",
              border: `2.5px solid ${COLORS.borderStrong}`,
              boxShadow: "0 28px 70px rgba(0,0,0,0.7)",
              rotate: "1.5deg",
              scale: String(interpolate(beatPop, [0, 1], [0.9, 1])),
            }}
          >
            <Img
              src={ASSETS.imgSrkSuit}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top",
                scale: String(interpolate(frame, [48, 92], [1.0, 1.05])),
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            <LogoChip src={ASSETS.logoNetflix} label="Netflix" delay={2} size={118} />
            <LogoChip src={ASSETS.logoPrime} label="Prime Video" delay={7} size={118} />
            <LogoChip src={ASSETS.logoHotstar} label="JioHotstar" delay={12} size={118} fullBleed />
            <LogoChip src={ASSETS.logoSonyLiv} label="Sony LIV" delay={17} size={118} fullBleed />
          </div>
        </div>
      )}

      {/* Beat 2: Home screen preview inside matte phone frame */}
      {beat === 2 && (
        <div
          style={{
            position: "absolute",
            top: 530,
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <PhoneFrame
            width={420}
            height={844}
            rotateDeg={interpolate(beatPop, [0, 1], [-4, -1])}
            scale={interpolate(beatPop, [0, 1], [0.9, 1.02])}
            accent={COLORS.gold}
          >
            <Sequence from={92} layout="none">
              <OffthreadVideo
                src={ASSETS.clipTabs}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Sequence>
          </PhoneFrame>
        </div>
      )}
      <CutFade frames={6} />
    </AbsoluteFill>
  );
};
