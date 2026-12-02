import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { RENK } from "../tema";
import { BASLIK_FONT } from "../fontlar";

const yumusak = Easing.bezier(0.16, 1, 0.3, 1);
const ac = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: yumusak });

/** Ortadan iki yana çizilen altın ayraç: ——— ● ———  (yıldız değil, yuvarlak). */
export const AltinAyrac: React.FC<{ baslangic?: number; genislik?: number; style?: React.CSSProperties }> = ({
  baslangic = 0,
  genislik = 420,
  style,
}) => {
  const frame = useCurrentFrame();
  const p = ac(frame, baslangic, baslangic + 24);
  const kol = (genislik / 2 - 22) * p;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, height: 20, ...style }}>
      <div style={{ width: kol, height: 2, background: `linear-gradient(90deg, rgba(154,100,8,0), ${RENK.vurgu})` }} />
      <div
        style={{
          width: 12,
          height: 12,
          borderRadius: 99,
          border: `2px solid ${RENK.vurgu}`,
          scale: String(p),
          background: RENK.krem,
        }}
      />
      <div style={{ width: kol, height: 2, background: `linear-gradient(90deg, ${RENK.vurgu}, rgba(154,100,8,0))` }} />
    </div>
  );
};

/** Küçük büyük-harf etiket: "ENBİYÂ · 1. ÂYET" */
export const Etiket: React.FC<{ metin: string; baslangic?: number; boyut?: number }> = ({
  metin,
  baslangic = 0,
  boyut = 34,
}) => {
  const frame = useCurrentFrame();
  const p = ac(frame, baslangic, baslangic + 20);
  return (
    <div
      style={{
        fontFamily: BASLIK_FONT,
        fontWeight: 700,
        fontSize: boyut,
        letterSpacing: boyut * 0.22 * p + boyut * 0.06,
        color: RENK.vurgu,
        opacity: p,
        textAlign: "center",
      }}
    >
      {metin.toLocaleUpperCase("tr-TR")}
    </div>
  );
};

/**
 * Yuvarlak madalyon: çift altın halka + koyu yeşil iç. İçine sayı/ikon/yazı konur.
 * Kural: yuvarlak, içinde yıldız yok.
 */
export const Madalyon: React.FC<{
  cap: number;
  baslangic?: number;
  children?: React.ReactNode;
  ic?: string;
  pasif?: boolean;
  catlak?: boolean;
}> = ({ cap, baslangic = 0, children, ic = RENK.madalyon, pasif = false, catlak = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [baslangic, baslangic + 0.8 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 14, mass: 0.8 }),
  });
  const halka = pasif ? RENK.gri : RENK.vurgu;
  const parilti = pasif ? 0 : (Math.sin((frame - baslangic) / fps * 1.6) + 1) / 2;
  const r = cap / 2;
  return (
    <div style={{ width: cap, height: cap, position: "relative", scale: String(p), opacity: Math.min(1, p * 1.5) }}>
      <svg width={cap} height={cap} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id={`mic-${cap}-${pasif}`} cx="40%" cy="35%" r="75%">
            <stop offset="0%" stopColor={pasif ? "#A9A9A1" : "#2C6A58"} />
            <stop offset="100%" stopColor={pasif ? "#6E6E68" : ic} />
          </radialGradient>
          <linearGradient id={`mh-${cap}-${pasif}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={pasif ? "#B8B8B0" : "#E2B85A"} />
            <stop offset="50%" stopColor={halka} />
            <stop offset="100%" stopColor={pasif ? "#9A9A92" : "#C9952E"} />
          </linearGradient>
        </defs>
        <circle cx={r} cy={r} r={r - 2} fill="none" stroke={`url(#mh-${cap}-${pasif})`} strokeWidth={cap * 0.03} />
        <circle cx={r} cy={r} r={r * 0.86} fill={`url(#mic-${cap}-${pasif})`} stroke={`url(#mh-${cap}-${pasif})`} strokeWidth={cap * 0.018} />
        {/* üstten süzülen ışık */}
        <ellipse cx={r * 0.8} cy={r * 0.55} rx={r * 0.45} ry={r * 0.22} fill="white" opacity={0.08 + parilti * 0.07} />
        {catlak ? (
          <path
            d={`M ${r * 0.9} ${r * 0.18} L ${r * 1.02} ${r * 0.62} L ${r * 0.86} ${r * 0.9} L ${r * 1.08} ${r * 1.3} L ${r * 0.98} ${r * 1.8}`}
            fill="none"
            stroke="#3F3F3A"
            strokeWidth={cap * 0.012}
            strokeLinejoin="round"
          />
        ) : null}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {children}
      </div>
    </div>
  );
};
