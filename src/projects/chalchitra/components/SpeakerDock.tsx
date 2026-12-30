import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  ASSETS,
  COLORS,
  FONTS,
  SAFE_ZONE,
  SpeakerRole,
  getVoiceAmplitude,
} from "../config";

/**
 * Editorial circular avatar powered by zero-key DiceBear v9 SVGs.
 * Includes subtle active-speaker scale, clean ring highlight, and a 2-3 frame lip/pulse cadence.
 */
const ApiAvatarPortrait: React.FC<{
  src: string;
  alt: string;
  speaking: boolean;
  accent: string;
  amplitude: number;
  frame: number;
  size?: number;
}> = ({ src, alt, speaking, accent, amplitude, frame, size = 82 }) => {
  // Subtle 2-3 frame cadence pulse while speaking (zero neon glow)
  const pulseTick = speaking && Math.floor(frame / 3) % 2 === 0 ? 1 : 0;
  const lipPulse = speaking ? Math.max(amplitude, pulseTick * 0.35) : 0;
  const bobY = speaking ? -lipPulse * 2.5 : 0;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        flexShrink: 0,
        translate: `0px ${bobY}px`,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          overflow: "hidden",
          backgroundColor: "#1A1C22",
          border: `${speaking ? 3 : 1.5}px solid ${speaking ? COLORS.goldAccent : accent}`,
          boxShadow: speaking
            ? "0 8px 22px rgba(0,0,0,0.62)"
            : "0 4px 12px rgba(0,0,0,0.36)",
        }}
      >
        <Img
          src={src}
          alt={alt}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            scale: speaking ? String(1 + lipPulse * 0.03) : "1",
          }}
        />
      </div>
      {/* Subtle speaking lip/pulse indicator pill */}
      {speaking && (
        <div
          style={{
            position: "absolute",
            bottom: -4,
            left: "50%",
            marginLeft: -12,
            width: 24,
            height: 6,
            borderRadius: 999,
            backgroundColor: COLORS.goldAccent,
            scale: `${0.75 + lipPulse * 0.5} ${0.8 + lipPulse * 0.6}`,
            border: `1.5px solid ${COLORS.bgDeep}`,
          }}
        />
      )}
    </div>
  );
};

export const VsBadge: React.FC<{ size?: number }> = ({ size = 56 }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.1) * 0.03;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: COLORS.gold,
        border: `3px solid ${COLORS.bgDeep}`,
        boxShadow: "0 10px 24px rgba(0,0,0,0.68), 0 0 0 1.5px rgba(245,241,232,0.26)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONTS.display,
        fontSize: Math.round(size * 0.42),
        fontWeight: 900,
        color: "#111214",
        letterSpacing: "-0.04em",
        scale: String(pulse),
        flexShrink: 0,
        zIndex: 60,
      }}
    >
      VS
    </div>
  );
};

export const TwoSpeakerDock: React.FC<{ activeRole: SpeakerRole }> = ({
  activeRole,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const amp = getVoiceAmplitude(frame);

  const leftActive = activeRole === "chalchitra";
  const rightActive = activeRole === "paid";

  const leftPop = spring({
    frame: leftActive ? frame : 12,
    fps,
    config: { damping: 16, stiffness: 200 },
  });
  const rightPop = spring({
    frame: rightActive ? frame : 12,
    fps,
    config: { damping: 16, stiffness: 200 },
  });

  const barScale = (active: boolean, phase: number) => {
    if (!active) return 0.14;
    const cadence = Math.floor((frame + phase) / 2) % 2 === 0 ? 1 : 0.65;
    return 0.25 + amp * 0.75 * cadence;
  };

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_ZONE.top,
        left: SAFE_ZONE.left,
        right: SAFE_ZONE.right,
        display: "flex",
        alignItems: "center",
        gap: 6,
        zIndex: 55,
      }}
    >
      {/* Person 1: CHALCHITRA (DiceBear chalchitra.svg) */}
      <div
        style={{
          flex: leftActive ? 1.12 : 0.94,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: leftActive ? "12px 15px" : "10px 12px",
          borderRadius: 22,
          backgroundColor: leftActive
            ? "rgba(27, 34, 32, 0.96)"
            : "rgba(18, 20, 24, 0.80)",
          border: `2px solid ${leftActive ? COLORS.goldAccent : COLORS.borderSoft}`,
          boxShadow: leftActive
            ? "0 14px 36px rgba(0,0,0,0.62)"
            : "0 6px 16px rgba(0,0,0,0.32)",
          opacity: leftActive ? 1 : rightActive ? 0.65 : 0.88,
          scale: String(
            leftActive
              ? interpolate(leftPop, [0, 1], [1.0, 1.06])
              : 1.0
          ),
          translate: leftActive ? "0px -2px" : "0px 0px",
          position: "relative",
        }}
      >
        <ApiAvatarPortrait
          src={ASSETS.apiAvatarChalchitra}
          alt="Chalchitra"
          speaking={leftActive}
          accent={COLORS.sage}
          amplitude={amp}
          frame={frame}
          size={leftActive ? 82 : 72}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
          <span
            style={{
              fontFamily: FONTS.display,
              fontSize: leftActive ? 21 : 18,
              fontWeight: 900,
              color: leftActive ? COLORS.ivory : COLORS.muted,
              letterSpacing: "0.02em",
            }}
          >
            CHALCHITRA
          </span>
          <span
            style={{
              fontFamily: FONTS.sans,
              fontSize: 14,
              fontWeight: 800,
              color: leftActive ? COLORS.goldAccent : COLORS.muted,
              letterSpacing: "0.04em",
            }}
          >
            {leftActive ? "● SPEAKING • FREE" : "FREE ACCESS"}
          </span>
          <div style={{ display: "flex", gap: 3, alignItems: "center", height: 12 }}>
            {[0.6, 1.0, 0.8, 0.5, 0.72].map((m, i) => (
              <div
                key={i}
                style={{
                  width: 4,
                  height: `${Math.max(3, Math.round(barScale(leftActive, i) * m * 12))}px`,
                  borderRadius: 2,
                  backgroundColor: leftActive ? COLORS.sage : COLORS.borderSoft,
                }}
              />
            ))}
          </div>
        </div>
        {leftActive && (
          <div
            style={{
              position: "absolute",
              bottom: -9,
              left: 44,
              width: 16,
              height: 16,
              backgroundColor: "rgba(27, 34, 32, 0.96)",
              borderRight: `2px solid ${COLORS.goldAccent}`,
              borderBottom: `2px solid ${COLORS.goldAccent}`,
              rotate: "45deg",
            }}
          />
        )}
      </div>

      {/* Classic VS emblem */}
      <div style={{ margin: "0 -12px", zIndex: 65 }}>
        <VsBadge size={50} />
      </div>

      {/* Person 2: OTHER OTTs (DiceBear other_ott.svg) */}
      <div
        style={{
          flex: rightActive ? 1.12 : 0.94,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 12,
          padding: rightActive ? "12px 15px" : "10px 12px",
          borderRadius: 22,
          backgroundColor: rightActive
            ? "rgba(38, 24, 26, 0.96)"
            : "rgba(18, 20, 24, 0.80)",
          border: `2px solid ${rightActive ? COLORS.goldAccent : COLORS.borderSoft}`,
          boxShadow: rightActive
            ? "0 14px 36px rgba(0,0,0,0.62)"
            : "0 6px 16px rgba(0,0,0,0.32)",
          opacity: rightActive ? 1 : leftActive ? 0.65 : 0.88,
          scale: String(
            rightActive
              ? interpolate(rightPop, [0, 1], [1.0, 1.06])
              : 1.0
          ),
          translate: rightActive ? "0px -2px" : "0px 0px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 4,
            minWidth: 0,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.display,
              fontSize: rightActive ? 21 : 18,
              fontWeight: 900,
              color: rightActive ? COLORS.ivory : COLORS.muted,
              letterSpacing: "0.02em",
            }}
          >
            OTHER OTTs
          </span>
          <span
            style={{
              fontFamily: FONTS.sans,
              fontSize: 14,
              fontWeight: 800,
              color: rightActive ? COLORS.goldAccent : COLORS.muted,
              letterSpacing: "0.04em",
            }}
          >
            {rightActive ? "● SPEAKING • PAID" : "PAID PLANS"}
          </span>
          <div style={{ display: "flex", gap: 3, alignItems: "center", height: 12 }}>
            {[0.5, 0.85, 1.0, 0.6, 0.78].map((m, i) => (
              <div
                key={i}
                style={{
                  width: 4,
                  height: `${Math.max(3, Math.round(barScale(rightActive, i + 1) * m * 12))}px`,
                  borderRadius: 2,
                  backgroundColor: rightActive ? COLORS.rust : COLORS.borderSoft,
                }}
              />
            ))}
          </div>
        </div>
        <ApiAvatarPortrait
          src={ASSETS.apiAvatarOtherOtt}
          alt="Other OTTs"
          speaking={rightActive}
          accent={COLORS.rust}
          amplitude={amp}
          frame={frame}
          size={rightActive ? 82 : 72}
        />
        {rightActive && (
          <div
            style={{
              position: "absolute",
              bottom: -9,
              right: 44,
              width: 16,
              height: 16,
              backgroundColor: "rgba(38, 24, 26, 0.96)",
              borderRight: `2px solid ${COLORS.goldAccent}`,
              borderBottom: `2px solid ${COLORS.goldAccent}`,
              rotate: "45deg",
            }}
          />
        )}
      </div>
    </div>
  );
};

const SPEAKER_META: Record<SpeakerRole, { label: string; color: string; avatar: string }> = {
  viewer: { label: "VIEWER • QUESTION", color: COLORS.ivory, avatar: ASSETS.apiAvatarViewer },
  chalchitra: { label: "CHALCHITRA • FREE", color: COLORS.sage, avatar: ASSETS.apiAvatarChalchitra },
  paid: { label: "OTHER OTTs • PAID", color: COLORS.rust, avatar: ASSETS.apiAvatarOtherOtt },
  host: { label: "APP WALKTHROUGH", color: COLORS.gold, avatar: ASSETS.apiAvatarHost },
};

export const SpeakerPill: React.FC<{ role: SpeakerRole }> = ({ role }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const amp = getVoiceAmplitude(frame);
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 200 } });
  const meta = SPEAKER_META[role];
  const pulseScale = 1 + (Math.floor(frame / 3) % 2 === 0 ? amp * 0.025 : 0);

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_ZONE.top,
        left: SAFE_ZONE.left,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "7px 20px 7px 8px",
        borderRadius: 999,
        backgroundColor: "rgba(21, 23, 28, 0.92)",
        border: `1.5px solid ${meta.color}`,
        boxShadow: "0 10px 26px rgba(0,0,0,0.46)",
        scale: String(interpolate(pop, [0, 1], [0.9, 1]) * pulseScale),
        opacity: pop,
        zIndex: 45,
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: "50%",
          overflow: "hidden",
          border: `1.5px solid ${meta.color}`,
          backgroundColor: "#1B1D24",
        }}
      >
        <Img
          src={meta.avatar}
          alt={meta.label}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      <span
        style={{
          fontFamily: FONTS.sans,
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: "0.08em",
          color: COLORS.ivory,
        }}
      >
        {meta.label}
      </span>
    </div>
  );
};
