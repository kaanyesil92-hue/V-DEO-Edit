import React, { createContext, useContext } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { GUVENLI_ALAN, type FormatAdi } from "../tema";

export const FormatBaglami = createContext<FormatAdi>("9:16");
export const useFormat = () => useContext(FormatBaglami);

/** Ölçek: tüm boyutlar 1080 genişliğe göre yazıldı. */
export const useOlcek = () => {
  const { width } = useVideoConfig();
  return width / 1080;
};

/**
 * Sahne içeriğini güvenli alana yerleştirir ve çok yavaş "nefes alan"
 * bir yakınlaşma uygular (sabit kare yok).
 */
export const GuvenliIcerik: React.FC<{
  children: React.ReactNode;
  hizala?: "center" | "flex-start" | "space-between";
  bosluk?: number;
  nefes?: boolean;
}> = ({ children, hizala = "center", bosluk = 48, nefes = true }) => {
  const format = useFormat();
  const g = GUVENLI_ALAN[format];
  const o = useOlcek();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const olcek = nefes ? 1 + 0.03 * (frame / Math.max(1, durationInFrames)) : 1;
  return (
    <AbsoluteFill
      style={{
        paddingTop: g.ust * o,
        paddingBottom: g.alt * o,
        paddingLeft: g.sol * o,
        paddingRight: g.sag * o,
      }}
    >
      <div
        style={{
          flex: 1,
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: hizala,
          gap: bosluk * o,
          scale: String(olcek),
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

/** Önizleme: platform arayüzünün kapattığı bölgeleri gösterir (render'da kapalı). */
export const GuvenliAlanKatmani: React.FC = () => {
  const format = useFormat();
  const g = GUVENLI_ALAN[format];
  const o = useOlcek();
  const kirmizi = "rgba(220,40,40,0.22)";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: g.ust * o, background: kirmizi }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: g.alt * o, background: kirmizi }} />
      <div style={{ position: "absolute", top: g.ust * o, bottom: g.alt * o, left: 0, width: g.sol * o, background: kirmizi }} />
      <div style={{ position: "absolute", top: g.ust * o, bottom: g.alt * o, right: 0, width: g.sag * o, background: kirmizi }} />
    </AbsoluteFill>
  );
};
