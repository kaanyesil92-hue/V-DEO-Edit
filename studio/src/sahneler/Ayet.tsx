import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Sahne, Zamanlama } from "../sema";
import { RENK, YAZI } from "../tema";
import { ARAPCA_FONT, BASLIK_FONT, MEAL_FONT } from "../fontlar";
import { GuvenliIcerik, useOlcek } from "../bilesenler/Cerceve";
import { AltinAyrac, Etiket } from "../bilesenler/Susleme";
import { Belir, KelimeKelime } from "../bilesenler/Yazi";
import { sesBaslangiclari } from "../zamanlama";

type P = { sahne: Extract<Sahne, { tur: "ayet" }>; z: Zamanlama };

const klamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Arapça bölümleri eşit (harf sayısına göre) dağıtır. */
const harfAgirlikli = (parcalar: string[], bas: number, sure: number) => {
  const w = parcalar.map((p) => Math.max(1, p.replace(/[ً-ٰٟ\s]/g, "").length));
  const t = w.reduce((a, b) => a + b, 0);
  let i = bas;
  return w.map((x) => {
    const b = Math.round(i);
    i += (x / t) * sure;
    return b;
  });
};

/**
 * ÂYET – üstte "SÛRE · N. ÂYET", Arapça bölümler tilavetle sırayla belirir
 * (okunan bölüm altın), ardından Diyanet meali aynı sırayla birikir, sonda künye.
 */
export const Ayet: React.FC<P> = ({ sahne, z }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const b = sesBaslangiclari(sahne, z);
  const icerikKare = z.kare;

  // Arapça penceresi: tilavet varsa onun süresi, yoksa sahnenin ilk %40'ı.
  const arBas = b.tilavet !== null ? Math.round(b.tilavet * fps) : Math.round(0.4 * fps);
  const arSure = z.tilavetSn ? Math.round(z.tilavetSn * fps) : Math.round(icerikKare * 0.32);
  const arBaslar = harfAgirlikli(sahne.arapca, arBas, arSure);
  const arBitis = arBas + arSure;

  // Meal penceresi: meal seslendirmesi varsa onun süresi, yoksa Arapçadan sonra.
  const mBas = b.seslendirme !== null ? Math.round(b.seslendirme * fps) : arBitis + Math.round(0.3 * fps);
  const mSure = z.seslendirmeSn ? Math.round(z.seslendirmeSn * 0.9 * fps) : Math.round(icerikKare * 0.3);
  const w = sahne.meal.map((m) => Math.max(1, m.split(/\s+/).length));
  const wt = w.reduce((a, c) => a + c, 0);
  let imlec = mBas;
  const mBaslar = w.map((x) => {
    const s = Math.round(imlec);
    imlec += (x / wt) * mSure;
    return s;
  });
  const kunyeBas = mBas + mSure + Math.round(0.2 * fps);
  // Kısa âyetler daha büyük yazılır; uzun âyetler güvenli alana sığsın diye küçülür.
  const harf = sahne.arapca.join("").replace(/[\u064B-\u065F\u0670\s]/g, "").length;
  const arOlcek = harf <= 30 ? 1.25 : harf <= 45 ? 1 : harf <= 90 ? 0.75 : harf <= 150 ? 0.62 : 0.55;
  const mealHarf = sahne.meal.join(" ").length;
  const mealOlcek = mealHarf <= 90 ? 1 : mealHarf <= 160 ? 0.9 : mealHarf <= 230 ? 0.82 : 0.74;

  return (
    <GuvenliIcerik bosluk={34}>
      <Etiket metin={`${sahne.sureAdi} · ${sahne.ayetNo}. ÂYET`} boyut={YAZI.etiket * o} />
      <AltinAyrac baslangic={6} genislik={460 * o} />
      <div
        dir="rtl"
        lang="ar"
        style={{
          fontFamily: ARAPCA_FONT,
          fontSize: YAZI.arapca * arOlcek * o,
          lineHeight: 1.9,
          textAlign: "center",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 22 * o,
        }}
      >
        {sahne.arapca.map((parca, i) => {
          const bas = arBaslar[i];
          const son = i + 1 < arBaslar.length ? arBaslar[i + 1] : arBitis;
          const p = interpolate(frame, [bas, bas + 0.6 * fps], [0, 1], { ...klamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
          // Okunan bölüm altın, okunduktan sonra koyu yeşile döner.
          const okunuyor = interpolate(frame, [bas, bas + 6, son, son + 12], [0, 1, 1, 0], klamp);
          return (
            <span
              key={i}
              style={{
                opacity: p,
                filter: `blur(${(1 - p) * 8}px)`,
                translate: `0 ${(1 - p) * 20}px`,
                color: okunuyor > 0.5 ? RENK.vurgu : RENK.yazi,
                textShadow: okunuyor > 0.5 ? `0 0 ${24 * okunuyor}px rgba(201,149,46,0.35)` : "none",
              }}
            >
              {parca}
            </span>
          );
        })}
      </div>
      <AltinAyrac baslangic={mBas - 10} genislik={260 * o} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 * o, alignItems: "center" }}>
        {sahne.meal.map((m, i) => (
          <KelimeKelime
            key={i}
            metin={m}
            baslangic={mBaslar[i]}
            aralik={0.06}
            boyut={YAZI.meal * mealOlcek * o}
            font={MEAL_FONT}
            agirlik={500}
            satirAraligi={1.3}
          />
        ))}
      </div>
      <Belir baslangic={kunyeBas}>
        <div style={{ fontFamily: BASLIK_FONT, fontWeight: 600, fontSize: YAZI.not * o, color: RENK.ikincil, letterSpacing: 1 }}>
          {sahne.kunye}
        </div>
      </Belir>
    </GuvenliIcerik>
  );
};
