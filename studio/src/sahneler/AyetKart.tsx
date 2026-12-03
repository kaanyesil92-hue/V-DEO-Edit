import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Sahne, Zamanlama } from "../sema";
import { RENK } from "../tema";
import { ARAPCA_FONT, BASLIK_FONT } from "../fontlar";
import { GuvenliIcerik, useOlcek } from "../bilesenler/Cerceve";
import { Belir, KelimeKelime } from "../bilesenler/Yazi";
import { Parsomen } from "../bilesenler/cizimler/kit";
import { sesBaslangiclari } from "../zamanlama";

type P = { sahne: Extract<Sahne, { tur: "ayet" }>; z: Zamanlama };
const klamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const yumusak = Easing.bezier(0.16, 1, 0.3, 1);

/** Kartın içindeki gece sahnesi: lacivert gök, nokta yıldızlar (yıldız şekli yok), hilal, parlayan tomar. */
const GeceSahnesi: React.FC<{ t: number }> = ({ t }) => {
  const id = React.useId().replace(/:/g, "");
  const noktalar = Array.from({ length: 46 }, (_, i) => ({
    x: (i * 173.3) % 820,
    y: 18 + ((i * 97.7) % 250),
    r: 1.4 + ((i * 7) % 3) * 0.7,
    f: i * 1.7,
  }));
  const hale = 0.5 + 0.12 * Math.sin(t * 1.6);
  return (
    <svg viewBox="0 40 820 280" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`g${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1B274A" />
          <stop offset="1" stopColor="#2B3C68" />
        </linearGradient>
        <radialGradient id={`h${id}`}>
          <stop offset="0" stopColor="#E9C36A" stopOpacity={hale} />
          <stop offset="1" stopColor="#E9C36A" stopOpacity="0" />
        </radialGradient>
        <mask id={`m${id}`}>
          <rect width="820" height="360" fill="white" />
          <circle cx="752" cy="58" r="27" fill="black" />
        </mask>
      </defs>
      <rect width="820" height="360" fill={`url(#g${id})`} />
      {noktalar.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={n.r} fill="#FFF6DC" opacity={0.35 + 0.35 * Math.sin(t * 1.8 + n.f)} />
      ))}
      <circle cx="738" cy="68" r="30" fill="#F0C760" mask={`url(#m${id})`} />
      <rect y="292" width="820" height="68" fill="#16203D" />
      <line x1="0" x2="820" y1="292" y2="292" stroke="#3A4C7A" strokeWidth="2" />
      <ellipse cx="410" cy="190" rx="260" ry="170" fill={`url(#h${id})`} />
      <g transform={`translate(0 ${Math.sin(t * 1.1) * 5})`}>
        <Parsomen x={410} y={186} s={0.6} t={t} parlak={0.5} />
      </g>
    </svg>
  );
};

/**
 * ÂYET (kartlı) – referans tarz: künye pili, gece sahneli kart, çerçeve içinde Arapça
 * (bölümler tilavetle sırayla, okunan altın), altında meal kelime kelime, sonda künye.
 */
export const AyetKart: React.FC<P> = ({ sahne, z }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const t = frame / fps;
  const b = sesBaslangiclari(sahne, z);

  const arBas = b.tilavet !== null ? Math.round(b.tilavet * fps) : Math.round(0.9 * fps);
  const arSure = z.tilavetSn ? Math.round(z.tilavetSn * fps) : Math.round(z.kare * 0.3);
  const arW = sahne.arapca.map((p) => Math.max(1, p.replace(/[ً-ٰٟ\s]/g, "").length));
  const arT = arW.reduce((a, c) => a + c, 0);
  let imlec = arBas;
  const arBaslar = arW.map((x) => {
    const s = Math.round(imlec);
    imlec += (x / arT) * arSure;
    return s;
  });
  const arBitis = arBas + arSure;

  const mBas = b.seslendirme !== null ? Math.round(b.seslendirme * fps) : arBitis + Math.round(0.3 * fps);
  const mSure = z.seslendirmeSn ? Math.round(z.seslendirmeSn * 0.9 * fps) : Math.round(z.kare * 0.42);
  const mW = sahne.meal.map((m) => Math.max(1, m.split(/\s+/).length));
  const mT = mW.reduce((a, c) => a + c, 0);
  imlec = mBas;
  const mBaslar = mW.map((x) => {
    const s = Math.round(imlec);
    imlec += (x / mT) * mSure;
    return s;
  });

  const harf = arT;
  const arBoyut = (harf <= 40 ? 64 : harf <= 90 ? 54 : 46) * o;
  const mealHarf = sahne.meal.join(" ").length;
  const mealBoyut = (mealHarf <= 90 ? 46 : mealHarf <= 160 ? 42 : 39) * o;

  const kart = spring({ frame, fps, config: { damping: 16 } });
  const cerceve = interpolate(frame, [0.5 * fps, 1.1 * fps], [0, 1], { ...klamp, easing: yumusak });

  return (
    <GuvenliIcerik bosluk={24} hizala="flex-start">
      <div style={{ height: 6 * o }} />
      {/* künye pili */}
      <div
        style={{
          opacity: Math.min(1, kart * 1.5),
          padding: `${8 * o}px ${26 * o}px`,
          borderRadius: 999,
          border: `${3 * o}px solid ${RENK.vurgu}`,
          background: "rgba(255,253,246,0.8)",
          fontFamily: BASLIK_FONT,
          fontWeight: 800,
          fontSize: 28 * o,
          letterSpacing: 1,
          color: RENK.vurgu,
        }}
      >
        {`${sahne.sureAdi.toLocaleUpperCase("tr-TR")} SÛRESİ · ${sahne.ayetNo}. ÂYET`}
      </div>
      {/* resimli kart */}
      <div
        style={{
          position: "relative",
          width: 820 * o,
          height: 280 * o,
          borderRadius: 26 * o,
          overflow: "hidden",
          border: `${5 * o}px solid ${RENK.vurguAcik}`,
          boxShadow: "0 22px 44px rgba(30,30,60,0.28)",
          opacity: Math.min(1, kart * 1.4),
          scale: String(0.94 + 0.06 * kart),
        }}
      >
        <GeceSahnesi t={t} />
        {sahne.kart?.rozet ? (
          <div
            style={{
              position: "absolute",
              left: 18 * o,
              top: 16 * o,
              padding: `${6 * o}px ${16 * o}px`,
              borderRadius: 999,
              background: "#FFF6DC",
              fontFamily: BASLIK_FONT,
              fontWeight: 800,
              fontSize: 24 * o,
              color: RENK.vurgu,
            }}
          >
            {sahne.kart.rozet}
          </div>
        ) : null}
      </div>
      {/* Arapça çerçevesi */}
      <div
        style={{
          position: "relative",
          width: 820 * o,
          marginTop: 6 * o,
          padding: `${22 * o}px ${40 * o}px ${34 * o}px`,
          borderRadius: 20 * o,
          background: "rgba(255,253,246,0.92)",
          border: `${4 * o}px solid ${RENK.vurguAcik}`,
          boxShadow: `inset 0 0 0 ${6 * o}px #FFFDF6, inset 0 0 0 ${8 * o}px rgba(201,149,46,0.55), 0 12px 26px rgba(90,70,30,0.12)`,
          opacity: cerceve,
          translate: `0 ${(1 - cerceve) * 20 * o}px`,
        }}
      >
        <div
          dir="rtl"
          lang="ar"
          style={{
            fontFamily: ARAPCA_FONT,
            fontSize: arBoyut,
            lineHeight: 1.75,
            textAlign: "center",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            columnGap: 18 * o,
            minHeight: arBoyut * 1.75,
          }}
        >
          {sahne.arapca.map((parca, i) => {
            const bas = arBaslar[i];
            const son = i + 1 < arBaslar.length ? arBaslar[i + 1] : arBitis;
            const p = interpolate(frame, [bas, bas + 0.6 * fps], [0, 1], { ...klamp, easing: yumusak });
            const okunuyor = interpolate(frame, [bas, bas + 6, son, son + 12], [0, 1, 1, 0], klamp);
            return (
              <span
                key={i}
                style={{
                  opacity: p,
                  filter: `blur(${(1 - p) * 8}px)`,
                  color: okunuyor > 0.5 ? RENK.vurgu : RENK.yazi,
                  textShadow: okunuyor > 0.5 ? `0 0 ${22 * okunuyor}px rgba(201,149,46,0.35)` : "none",
                }}
              >
                {parca}
              </span>
            );
          })}
        </div>
        {/* âyet no madalyonu (yuvarlak – yıldız yok) */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: -24 * o,
            translate: "-50% 0",
            width: 48 * o,
            height: 48 * o,
            borderRadius: 99,
            background: "#FFF6DC",
            border: `${4 * o}px solid ${RENK.vurgu}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: BASLIK_FONT,
            fontWeight: 800,
            fontSize: 22 * o,
            color: RENK.vurgu,
          }}
        >
          {sahne.ayetNo}
        </div>
      </div>
      {/* meal */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 * o, alignItems: "center", marginTop: 22 * o, padding: `0 ${10 * o}px` }}>
        {sahne.meal.map((m, i) => (
          <KelimeKelime key={i} metin={m} baslangic={mBaslar[i]} aralik={0.06} boyut={mealBoyut} agirlik={700} satirAraligi={1.3} />
        ))}
      </div>
      <Belir baslangic={mBas + mSure + Math.round(0.2 * fps)}>
        <div style={{ fontFamily: BASLIK_FONT, fontWeight: 600, fontSize: 28 * o, color: RENK.ikincil }}>{sahne.kunye}</div>
      </Belir>
    </GuvenliIcerik>
  );
};
