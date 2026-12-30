import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CutFade, IconComment, IconRepeat, IconSend, IconUserPlus } from "../../../shared/components";
import { ChalchitraBg, SpeakerPill, VirtualDmToast } from "../components";
import { ASSETS, COLORS, FONTS, SAFE_ZONE } from "../config";

// =========================================================================
// Scene 8: 65.60s - 80.364s (frames 1968 - 2411) — CTA + Virtual DM Toast Hold
// Zero fade-to-black / zero trailing blank frames through exact frame 2410!
// =========================================================================
export const SceneCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isAltBeat = frame >= 249;
  const badgePop = spring({ frame, fps, config: { damping: 14, stiffness: 190 } });
  const endSettle = interpolate(frame, [249, 443], [1.0, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <ChalchitraBg tone="host" />
      <SpeakerPill role="host" />

      <div
        style={{
          position: "absolute",
          top: 306,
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
            width: 158,
            height: 158,
            borderRadius: 38,
            overflow: "hidden",
            border: `3px solid ${COLORS.gold}`,
            boxShadow: "0 22px 60px rgba(0,0,0,0.7)",
            scale: String(interpolate(badgePop, [0, 1], [0.55, 1])),
          }}
        >
          <Img src={ASSETS.logoChalchitra} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>

        {!isAltBeat ? (
          <>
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
              LINK CHAHIYE?
            </div>
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { num: "01", text: "FOLLOW PAGE", icon: <IconUserPlus size={30} color={COLORS.gold} />, delay: 4 },
                { num: "02", text: "REPOST REEL", icon: <IconRepeat size={30} color={COLORS.gold} />, delay: 18 },
                { num: "03", text: "COMMENT \"4K\"", icon: <IconComment size={30} color="#111214" />, delay: 32, hot: true },
              ].map((step) => {
                const sPop = spring({
                  frame: Math.max(0, frame - step.delay),
                  fps,
                  config: { damping: 14, stiffness: 210 },
                });
                return (
                  <div
                    key={step.num}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "18px 26px",
                      borderRadius: 22,
                      backgroundColor: step.hot ? COLORS.gold : "rgba(27, 29, 36, 0.92)",
                      border: `1.5px solid ${step.hot ? COLORS.goldAccent : COLORS.borderStrong}`,
                      scale: String(interpolate(sPop, [0, 1], [0.85, 1])),
                      opacity: sPop,
                      boxShadow: "0 14px 36px rgba(0,0,0,0.48)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                      <span style={{ fontFamily: FONTS.display, fontSize: 32, fontWeight: 900, color: step.hot ? "#111214" : COLORS.gold }}>
                        {step.num}
                      </span>
                      <span style={{ fontFamily: FONTS.display, fontSize: 36, fontWeight: 900, color: step.hot ? "#111214" : COLORS.ivory }}>
                        {step.text}
                      </span>
                    </div>
                    {step.icon}
                  </div>
                );
              })}
            </div>
            <VirtualDmToast delay={72} />
          </>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
              padding: "40px 32px",
              borderRadius: 30,
              backgroundColor: "rgba(27, 29, 36, 0.94)",
              border: `2px solid ${COLORS.gold}`,
              boxShadow: "0 24px 66px rgba(0,0,0,0.68)",
              width: "100%",
              scale: String(endSettle),
            }}
          >
            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 46,
                fontWeight: 900,
                color: COLORS.ivory,
                textAlign: "center",
                lineHeight: 1.1,
              }}
            >
              COMMENT NAHI KARNA?
            </div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 14,
                padding: "18px 36px",
                borderRadius: 999,
                backgroundColor: COLORS.gold,
                color: "#111214",
                fontFamily: FONTS.display,
                fontSize: 40,
                fontWeight: 900,
              }}
            >
              <IconSend size={32} color="#111214" />
              <span>REEL DM KAR DO</span>
            </div>
            <VirtualDmToast delay={265} />
            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: 26,
                fontWeight: 800,
                color: COLORS.sage,
                textAlign: "center",
              }}
            >
              Chalchitra • Free • 4K • Ad-Free
            </div>
          </div>
        )}
      </div>
      <CutFade frames={5} />
    </AbsoluteFill>
  );
};
