import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CutFade, FeatureBadge, IconAnime, IconGlobe, IconLive, IconShield, IconStream, IconTv, NoAdsBadge, PhoneFrame } from "../../../shared/components";
import { ChalchitraBg, SpeakerPill, VirtualDownloadCard, VirtualWaveHUD } from "../components";
import { ASSETS, COLORS, FONTS, SAFE_ZONE } from "../config";

// =========================================================================
// Scene 7: 45.80s - 65.60s (frames 1374 - 1968) — Walkthrough + Tennis + Download HUD
// =========================================================================
export const SceneWalkthrough: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beats = [
    { start: 0, end: 96, title: "ALL-IN-ONE APP", badge: "FREE STREAMING", icon: <IconStream size={22} color={COLORS.gold} /> },
    { start: 96, end: 198, title: "LIVE SPORTS & OTT", badge: "AUSTRALIAN OPEN • LIVE", icon: <IconLive size={22} color={COLORS.gold} /> },
    { start: 198, end: 294, title: "SERIES & ANIME", badge: "UNLIMITED", icon: <IconAnime size={22} color={COLORS.gold} /> },
    { start: 294, end: 384, title: "CRISP 4K QUALITY", badge: "4K ULTRA HD", icon: <IconTv size={22} color={COLORS.gold} /> },
    { start: 384, end: 474, title: "(01) HINDI + ALL", badge: "10+ LANGUAGES", icon: <IconGlobe size={22} color={COLORS.gold} /> },
    { start: 474, end: 594, title: "ZERO FALTU ADS", badge: "AD-FREE", icon: <IconShield size={22} color={COLORS.sage} /> },
  ];
  const currentIdx = Math.max(
    0,
    beats.findIndex((b) => frame >= b.start && frame < b.end)
  );
  const b = beats[currentIdx] ?? beats[0];
  const localFrame = frame - b.start;
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 210 },
  });

  return (
    <AbsoluteFill>
      <ChalchitraBg tone={currentIdx === 5 ? "chalchitra" : "host"} />
      <SpeakerPill role="host" />

      <div
        style={{
          position: "absolute",
          top: 294,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div style={{ scale: String(interpolate(pop, [0, 1], [0.85, 1])) }}>
          <FeatureBadge
            icon={b.icon}
            label={b.badge}
            accent={currentIdx === 5 ? COLORS.sage : COLORS.gold}
          />
        </div>

        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 52,
            fontWeight: 900,
            color: COLORS.ivory,
            textAlign: "center",
            letterSpacing: "-0.02em",
          }}
        >
          {b.title}
        </div>

        {currentIdx === 0 && (
          <>
            <PhoneFrame width={420} height={844} accent={COLORS.gold}>
              <OffthreadVideo
                src={ASSETS.clipTabs}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </PhoneFrame>
          </>
        )}

        {/* Beat 1: NEW Live Tennis (Alcaraz vs Djokovic) + Koffee w/ Karan! */}
        {currentIdx === 1 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22, marginTop: 12 }}>
            <div
              style={{
                width: 850,
                height: 430,
                borderRadius: 24,
                overflow: "hidden",
                border: `2.5px solid ${COLORS.gold}`,
                boxShadow: "0 20px 56px rgba(0,0,0,0.75)",
              }}
            >
              <Sequence from={96} layout="none">
                <OffthreadVideo
                  src={ASSETS.clipTennis}
                  muted
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    scale: "1.14",
                    transformOrigin: "center bottom",
                  }}
                />
              </Sequence>
            </div>
            <div
              style={{
                width: 680,
                height: 310,
                borderRadius: 22,
                overflow: "hidden",
                border: `2px solid ${COLORS.borderStrong}`,
                boxShadow: "0 18px 46px rgba(0,0,0,0.68)",
              }}
            >
              <Sequence from={96} layout="none">
                <OffthreadVideo
                  src={ASSETS.clipPanchayat}
                  muted
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Sequence>
            </div>
          </div>
        )}

        {/* Beat 2: Real Anime tab video flanked by depth-layered parallax API anime posters */}
        {currentIdx === 2 && (
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 860,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Back parallax layer: apiAnime4 (Death Note) */}
            <div
              style={{
                position: "absolute",
                right: 26,
                bottom: 64 + Math.sin(localFrame * 0.05) * 14,
                width: 205,
                height: 295,
                borderRadius: 18,
                overflow: "hidden",
                border: `1.5px solid ${COLORS.borderSoft}`,
                boxShadow: "0 18px 44px rgba(0,0,0,0.68)",
                rotate: "6deg",
                opacity: 0.82,
                scale: String(interpolate(pop, [0, 1], [0.68, 1])),
              }}
            >
              <Img src={ASSETS.apiAnime4} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            {/* Mid parallax layer: apiAnime1 (Attack on Titan) */}
            <div
              style={{
                position: "absolute",
                left: 22,
                bottom: 48 + Math.cos(localFrame * 0.045) * 16,
                width: 210,
                height: 300,
                borderRadius: 18,
                overflow: "hidden",
                border: `1.5px solid ${COLORS.borderStrong}`,
                boxShadow: "0 18px 44px rgba(0,0,0,0.7)",
                rotate: "-5deg",
                scale: String(interpolate(pop, [0, 1], [0.65, 1])),
              }}
            >
              <Img src={ASSETS.apiAnime1} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            {/* Foreground parallax layer: apiAnime2 (Demon Slayer) */}
            <div
              style={{
                position: "absolute",
                left: 4,
                top: 76 + Math.sin(localFrame * 0.06) * 20,
                width: 238,
                height: 348,
                borderRadius: 20,
                overflow: "hidden",
                border: `2px solid ${COLORS.borderStrong}`,
                boxShadow: "0 22px 54px rgba(0,0,0,0.74)",
                rotate: "-8deg",
                scale: String(interpolate(pop, [0, 1], [0.7, 1])),
              }}
            >
              <Img src={ASSETS.apiAnime2} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            {/* Foreground parallax layer: apiAnime3 (Jujutsu Kaisen) */}
            <div
              style={{
                position: "absolute",
                right: 4,
                top: 112 + Math.cos(localFrame * 0.055) * 22,
                width: 238,
                height: 348,
                borderRadius: 20,
                overflow: "hidden",
                border: `2px solid ${COLORS.gold}`,
                boxShadow: "0 22px 54px rgba(0,0,0,0.74)",
                rotate: "8deg",
                scale: String(interpolate(pop, [0, 1], [0.7, 1])),
              }}
            >
              <Img src={ASSETS.apiAnime3} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <PhoneFrame width={396} height={796} rotateDeg={-1} accent={COLORS.gold}>
              <Sequence from={198} layout="none">
                <OffthreadVideo
                  src={ASSETS.clipAnime}
                  muted
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Sequence>
            </PhoneFrame>
          </div>
        )}

        {/* Beat 3: Panchayat 4K + Virtual Animated Download Progress Card */}
        {currentIdx === 3 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, marginTop: 22 }}>
            <div
              style={{
                width: 856,
                height: 440,
                borderRadius: 26,
                overflow: "hidden",
                border: `2.5px solid ${COLORS.gold}`,
                boxShadow: "0 22px 60px rgba(0,0,0,0.75)",
              }}
            >
              <Sequence from={294} layout="none">
                <OffthreadVideo
                  src={ASSETS.clipPanchayat}
                  muted
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Sequence>
            </div>
            <VirtualDownloadCard localFrame={localFrame} durationFrames={90} />
            <VirtualWaveHUD color={COLORS.gold} label="4K ULTRA HD • READY" />
          </div>
        )}

        {currentIdx === 4 && (
          <PhoneFrame width={432} height={868} rotateDeg={1} accent={COLORS.borderStrong}>
            <Sequence from={384} layout="none">
              <OffthreadVideo
                src={ASSETS.clipTabs}
                startFrom={90}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Sequence>
          </PhoneFrame>
        )}

        {currentIdx === 5 && (
          <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
            <PhoneFrame width={432} height={868} accent={COLORS.sage}>
              <Sequence from={474} layout="none">
                <OffthreadVideo
                  src={ASSETS.clipHero}
                  muted
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Sequence>
            </PhoneFrame>
            <div
              style={{
                position: "absolute",
                top: 230,
                rotate: "-6deg",
                scale: String(interpolate(pop, [0, 1], [1.28, 1])),
              }}
            >
              <NoAdsBadge size={184} />
            </div>
          </div>
        )}
      </div>
      <CutFade frames={5} />
    </AbsoluteFill>
  );
};
