import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { IconCheck, IconDownload } from "../../../shared/components";
import { ASSETS, COLORS, FONTS, getVoiceAmplitude } from "../config";

/** Audio-reactive voice waveform strip */
export const VirtualWaveHUD: React.FC<{ color?: string; label?: string }> = ({
  color = COLORS.gold,
  label = "4K STREAM • LIVE",
}) => {
  const frame = useCurrentFrame();
  const amp = getVoiceAmplitude(frame);
  const bars = [0.35, 0.62, 0.95, 0.7, 1.0, 0.55, 0.82, 0.48, 0.9, 0.6, 0.4];

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        padding: "10px 20px",
        borderRadius: 999,
        backgroundColor: "rgba(18, 20, 26, 0.88)",
        border: `1.5px solid ${COLORS.borderStrong}`,
      }}
    >
      <div style={{ display: "flex", gap: 4, alignItems: "center", height: 22 }}>
        {bars.map((b, i) => {
          const wave = Math.abs(Math.sin(frame * 0.22 + i * 0.65));
          const h = Math.max(4, Math.round((0.25 + amp * 0.75) * b * (0.4 + wave * 0.6) * 22));
          return (
            <div
              key={i}
              style={{
                width: 4,
                height: h,
                borderRadius: 3,
                backgroundColor: color,
              }}
            />
          );
        })}
      </div>
      <span
        style={{
          fontFamily: FONTS.sans,
          fontSize: 16,
          fontWeight: 800,
          color: COLORS.ivory,
          letterSpacing: "0.08em",
        }}
      >
        {label}
      </span>
    </div>
  );
};

/** Virtual animated 4K download progress card */
export const VirtualDownloadCard: React.FC<{ localFrame: number; durationFrames: number }> = ({
  localFrame,
  durationFrames,
}) => {
  const pct = Math.min(
    100,
    Math.round(
      interpolate(localFrame, [6, durationFrames - 18], [12, 100], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    )
  );
  return (
    <div
      style={{
        width: 820,
        padding: "18px 26px",
        borderRadius: 22,
        backgroundColor: "rgba(21, 24, 30, 0.94)",
        border: `1.5px solid ${COLORS.gold}`,
        boxShadow: "0 18px 44px rgba(0,0,0,0.6)",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <IconDownload size={26} color={COLORS.gold} />
          <span style={{ fontFamily: FONTS.display, fontSize: 24, fontWeight: 900, color: COLORS.ivory }}>
            Panchayat S4 • 4K UHD
          </span>
        </div>
        <span style={{ fontFamily: FONTS.display, fontSize: 26, fontWeight: 900, color: pct === 100 ? COLORS.sage : COLORS.goldAccent }}>
          {pct === 100 ? "READY ✓" : `${pct}%`}
        </span>
      </div>
      <div
        style={{
          width: "100%",
          height: 12,
          borderRadius: 999,
          backgroundColor: "rgba(245,241,232,0.12)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            borderRadius: 999,
            backgroundColor: pct === 100 ? COLORS.sage : COLORS.gold,
          }}
        />
      </div>
    </div>
  );
};

/** Virtual DM notification toast */
export const VirtualDmToast: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "14px 24px",
        borderRadius: 20,
        backgroundColor: "rgba(25, 32, 31, 0.96)",
        border: `1.5px solid ${COLORS.sage}`,
        boxShadow: "0 18px 46px rgba(0,0,0,0.65)",
        translate: `0px ${interpolate(pop, [0, 1], [34, 0])}px`,
        opacity: pop,
      }}
    >
      <div
        style={{
          width: 46,
          height: 46,
          borderRadius: 12,
          overflow: "hidden",
          border: `1.5px solid ${COLORS.gold}`,
        }}
      >
        <Img src={ASSETS.logoChalchitra} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 800, color: COLORS.ivory }}>
          New DM • Link Sent
        </span>
        <span style={{ fontFamily: FONTS.sans, fontSize: 15, fontWeight: 600, color: COLORS.sage }}>
          Chalchitra APK • Ready to watch free
        </span>
      </div>
      <IconCheck size={24} color={COLORS.sage} />
    </div>
  );
};
