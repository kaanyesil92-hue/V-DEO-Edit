import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GUVENLI_ALAN, RENK, YAZI } from "../tema";
import { BASLIK_FONT } from "../fontlar";
import { useFormat, useOlcek } from "./Cerceve";
import { duzMetin } from "./Yazi";

export type AltyaziParcasi = { metin: string; bas: number; bit: number };

/** Seslendirme metnini 3–5 kelimelik öbeklere böler ve ses süresine dağıtır. */
export const altyaziOlustur = (metin: string, basKare: number, sureKare: number): AltyaziParcasi[] => {
  const kelimeler = duzMetin(metin).split(/\s+/).filter(Boolean);
  const obekler: string[][] = [];
  let o: string[] = [];
  for (const k of kelimeler) {
    o.push(k);
    if (o.length >= 5 || (o.length >= 3 && /[.,!?;:…]$/.test(k))) {
      obekler.push(o);
      o = [];
    }
  }
  if (o.length) obekler.push(o);
  const harf = obekler.map((x) => x.join(" ").length);
  const toplam = harf.reduce((a, b) => a + b, 0) || 1;
  let imlec = basKare;
  return obekler.map((x, i) => {
    const bas = imlec;
    imlec += (harf[i] / toplam) * sureKare;
    return { metin: x.join(" "), bas: Math.round(bas), bit: Math.round(imlec) };
  });
};

/** Alt güvenli alanın hemen üstünde, yarı saydam krem şerit içinde altyazı. */
export const Altyazi: React.FC<{ parcalar: AltyaziParcasi[] }> = ({ parcalar }) => {
  const frame = useCurrentFrame();
  const format = useFormat();
  const o = useOlcek();
  const p = parcalar.find((x) => frame >= x.bas && frame < x.bit);
  if (!p) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: (GUVENLI_ALAN[format].alt + 20) * o, paddingRight: GUVENLI_ALAN[format].sag * o * 0.5 }}>
      <div
        style={{
          fontFamily: BASLIK_FONT,
          fontWeight: 800,
          fontSize: YAZI.altyazi * o,
          color: RENK.krem,
          background: "rgba(23,54,46,0.82)",
          padding: `${10 * o}px ${24 * o}px`,
          borderRadius: 18 * o,
          maxWidth: 820 * o,
          textAlign: "center",
        }}
      >
        {p.metin}
      </div>
    </AbsoluteFill>
  );
};
