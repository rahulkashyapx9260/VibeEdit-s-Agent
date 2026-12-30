import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CutFade, FeatureBadge, IconAnime, IconCheck, IconDownload, IconFilm, IconLive, IconShield, IconTv, LogoChip, PhoneFrame } from "../../../shared/components";
import { ChalchitraBg, TwoSpeakerDock, VirtualWaveHUD } from "../components";
import { ASSETS, COLORS, FONTS, SAFE_ZONE } from "../config";

// =========================================================================
// Scene 4: 20.40s - 32.40s (frames 612 - 972) — Counter-Pitch + NEW Anime & Live TV
// =========================================================================
export const SceneChalchitraCounter: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = frame < 96 ? 0 : frame < 192 ? 1 : frame < 276 ? 2 : 3;
  const pop = spring({
    frame: frame % 96,
    fps,
    config: { damping: 14, stiffness: 200 },
  });

  return (
    <AbsoluteFill>
      <ChalchitraBg tone="chalchitra" />
      <TwoSpeakerDock activeRole="chalchitra" />

      {beat === 0 && (
        <div
          style={{
            position: "absolute",
            top: 392,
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
              fontSize: 56,
              fontWeight: 900,
              color: COLORS.ivory,
              textAlign: "center",
              lineHeight: 1.06,
            }}
          >
            SAARE <span style={{ color: COLORS.goldAccent }}>OTT APPS</span>
            <br />
            EK HI JAGAH
          </div>
          <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
            <LogoChip src={ASSETS.logoNetflix} label="Netflix" delay={4} size={126} />
            <LogoChip src={ASSETS.logoPrime} label="Prime Video" delay={9} size={126} />
            <LogoChip src={ASSETS.logoHotstar} label="JioHotstar" delay={14} size={126} fullBleed />
            <LogoChip src={ASSETS.logoSonyLiv} label="Sony LIV" delay={19} size={126} fullBleed />
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <FeatureBadge icon={<IconShield size={18} color={COLORS.sage} />} label="AD-FREE" accent={COLORS.sage} />
            <FeatureBadge icon={<IconCheck size={18} color={COLORS.gold} />} label="BUFFER-FREE" accent={COLORS.gold} />
            <FeatureBadge icon={<IconDownload size={18} color={COLORS.sage} />} label="FREE ACCESS" accent={COLORS.borderStrong} />
          </div>
          <VirtualWaveHUD color={COLORS.sage} label="ALL OTTs UNLOCKED" />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              padding: "20px 36px",
              borderRadius: 28,
              backgroundColor: "rgba(25, 32, 31, 0.94)",
              border: `2.5px solid ${COLORS.sage}`,
              boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
              scale: String(interpolate(pop, [0, 1], [0.82, 1])),
            }}
          >
            <Img src={ASSETS.logoChalchitra} style={{ width: 84, height: 84, borderRadius: 20, objectFit: "cover" }} />
            <span style={{ fontFamily: FONTS.display, fontSize: 44, fontWeight: 900, color: COLORS.ivory }}>
              CHALCHITRA
            </span>
          </div>
        </div>
      )}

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
            gap: 18,
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            <FeatureBadge icon={<IconFilm size={20} color={COLORS.gold} />} label="TRENDING" accent={COLORS.borderStrong} />
            <FeatureBadge icon={<IconDownload size={20} color={COLORS.sage} />} label="DOWNLOADS" accent={COLORS.sage} />
          </div>
          <PhoneFrame width={440} height={884} accent={COLORS.sage}>
            <Sequence from={96} layout="none">
              <OffthreadVideo
                src={ASSETS.clipBrowse}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Sequence>
          </PhoneFrame>
        </div>
      )}

      {/* Beat 2: NEW real Anime tab screen recording + parallax API anime posters */}
      {beat === 2 && (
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
          {/* Subtle depth-layered parallax posters behind the dual phone showcase */}
          <div
            style={{
              position: "absolute",
              left: -14,
              top: 120 + Math.sin(frame * 0.04) * 14,
              width: 190,
              height: 280,
              borderRadius: 18,
              overflow: "hidden",
              border: `1.5px solid ${COLORS.borderSoft}`,
              opacity: 0.32,
              rotate: "-10deg",
            }}
          >
            <Img src={ASSETS.apiAnime2} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div
            style={{
              position: "absolute",
              right: -14,
              top: 160 + Math.cos(frame * 0.035) * 14,
              width: 190,
              height: 280,
              borderRadius: 18,
              overflow: "hidden",
              border: `1.5px solid ${COLORS.gold}`,
              opacity: 0.32,
              rotate: "10deg",
            }}
          >
            <Img src={ASSETS.apiAnime3} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            <FeatureBadge icon={<IconAnime size={20} color={COLORS.goldAccent} />} label="ANIME HUB" accent={COLORS.gold} />
            <FeatureBadge icon={<IconTv size={20} color={COLORS.sage} />} label="BUFFER-FREE" accent={COLORS.sage} />
          </div>
          <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
            <PhoneFrame width={394} height={792} rotateDeg={-2} accent={COLORS.gold}>
              <Sequence from={192} layout="none">
                <OffthreadVideo
                  src={ASSETS.clipAnime}
                  muted
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Sequence>
            </PhoneFrame>
            <PhoneFrame width={394} height={792} rotateDeg={2} accent={COLORS.borderStrong}>
              <Sequence from={192} layout="none">
                <OffthreadVideo
                  src={ASSETS.clipHero}
                  startFrom={40}
                  muted
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Sequence>
            </PhoneFrame>
          </div>
        </div>
      )}

      {/* Beat 3: Upright Live Cricket + NEW Live TV Channels Scroll! */}
      {beat === 3 && (
        <div
          style={{
            position: "absolute",
            top: 388,
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 22,
          }}
        >
          <FeatureBadge
            icon={<IconLive size={24} color={COLORS.goldAccent} />}
            label="LIVE CRICKET & SPORTS TV"
            accent={COLORS.gold}
          />
          <div
            style={{
              width: 850,
              height: 438,
              borderRadius: 26,
              overflow: "hidden",
              border: `2.5px solid ${COLORS.gold}`,
              boxShadow: "0 22px 58px rgba(0,0,0,0.7)",
            }}
          >
            <Sequence from={276} layout="none">
              <OffthreadVideo
                src={ASSETS.clipCricket1}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Sequence>
          </div>
          <PhoneFrame width={360} height={380} accent={COLORS.sage}>
            <Sequence from={276} layout="none">
              <OffthreadVideo
                src={ASSETS.clipLiveTvScroll}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
              />
            </Sequence>
          </PhoneFrame>
        </div>
      )}
      <CutFade frames={6} />
    </AbsoluteFill>
  );
};
