import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { RENK } from "../tema";
import { BASLIK_FONT } from "../fontlar";
import { useOlcek } from "./Cerceve";

/**
 * Küçük "EnbiyAnaliz" filigranı (referans videolardaki gibi her karede, altta ortada).
 * Logo yerine geçmez: yalnız yazı + küçük halka. Kapanışta (logo ekrandayken) çekilir.
 */
export const Filigran: React.FC<{ gizleBas?: number | null }> = ({ gizleBas = null }) => {
  const frame = useCurrentFrame();
  const o = useOlcek();
  const g = gizleBas === null ? 1 : interpolate(frame, [gizleBas - 10, gizleBas + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const giris = interpolate(frame, [4, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (g <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 70 * o, // sağdaki düğme sütunu payı: güvenli alanın ortası
          top: 1452 * o,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 10 * o,
          opacity: 0.85 * g * giris,
          fontFamily: BASLIK_FONT,
          fontWeight: 700,
          fontSize: 28 * o,
          color: RENK.vurgu,
          letterSpacing: 0.5,
        }}
      >
        <span
          style={{
            width: 20 * o,
            height: 20 * o,
            borderRadius: 99,
            border: `${3 * o}px solid ${RENK.vurgu}`,
            boxSizing: "border-box",
          }}
        />
        EnbiyAnaliz
      </div>
    </AbsoluteFill>
  );
};
