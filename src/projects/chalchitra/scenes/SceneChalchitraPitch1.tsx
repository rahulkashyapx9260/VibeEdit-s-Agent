import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CutFade, FeatureBadge, IconFilm, IconStream, NoAdsBadge, PhoneFrame } from "../../../shared/components";
import { ChalchitraBg, TwoSpeakerDock } from "../components";
import { ASSETS, COLORS, SAFE_ZONE } from "../config";

// =========================================================================
// Scene 2: 4.90s - 12.30s (frames 147 - 369) — Chalchitra + KING poster + FREE
// =========================================================================
export const SceneChalchitraPitch1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = frame < 75 ? 0 : frame < 155 ? 1 : 2;
  const pop = spring({
    frame: beat === 0 ? frame : beat === 1 ? frame - 75 : frame - 155,
    fps,
    config: { damping: 14, stiffness: 200 },
  });

  return (
    <AbsoluteFill>
      <ChalchitraBg tone="chalchitra" />
      <TwoSpeakerDock activeRole="chalchitra" />

      {/* Beat 0: Dramatic KING movie poster reveal! */}
      {beat === 0 && (
        <div
          style={{
            position: "absolute",
            top: 382,
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <FeatureBadge
            icon={<IconFilm size={22} color={COLORS.gold} />}
            label="KING • 2026 SHOWCASE"
            accent={COLORS.gold}
          />
          <div
            style={{
              width: 500,
              height: 750,
              borderRadius: 30,
              overflow: "hidden",
              border: `3px solid ${COLORS.gold}`,
              boxShadow: "0 30px 80px rgba(0,0,0,0.8)",
              scale: String(interpolate(pop, [0, 1], [0.8, 1])),
            }}
          >
            <Img
              src={ASSETS.imgKingPoster}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                scale: String(interpolate(frame, [0, 75], [1.0, 1.07])),
              }}
            />
          </div>
        </div>
      )}

      {/* Beat 1: App splash clip + Chalchitra emblem */}
      {beat === 1 && (
        <div
          style={{
            position: "absolute",
            top: 382,
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <FeatureBadge
            icon={<IconStream size={24} color={COLORS.sage} />}
            label="ZERO SUBSCRIPTION REQUIRED"
            accent={COLORS.sage}
          />
          <PhoneFrame width={440} height={884} rotateDeg={1} accent={COLORS.sage}>
            <Sequence from={75} layout="none">
              <OffthreadVideo
                src={ASSETS.clipSplash}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Sequence>
          </PhoneFrame>
        </div>
      )}

      {/* Beat 2: Clean FREE hanging sign + NO ADS badge + Home screen */}
      {beat === 2 && (
        <div
          style={{
            position: "absolute",
            top: 382,
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <PhoneFrame width={432} height={868} rotateDeg={-1} accent={COLORS.gold}>
            <Sequence from={155} layout="none">
              <OffthreadVideo
                src={ASSETS.clipHero}
                startFrom={20}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Sequence>
          </PhoneFrame>
          {/* User's transparent FREE hanging badge PNG */}
          <div
            style={{
              position: "absolute",
              top: 66,
              right: 26,
              width: 170,
              height: 170,
              rotate: "8deg",
              scale: String(interpolate(pop, [0, 1], [0.3, 1])),
            }}
          >
            <Img
              src={ASSETS.imgFreeBadge}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
          {/* Clean watermark-free vector NO ADS emblem */}
          <div
            style={{
              position: "absolute",
              bottom: 130,
              left: 26,
              rotate: "-8deg",
              scale: String(interpolate(pop, [0, 1], [0.3, 1])),
            }}
          >
            <NoAdsBadge size={134} />
          </div>
        </div>
      )}
      <CutFade frames={6} />
    </AbsoluteFill>
  );
};
