import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { RENK } from "../tema";
import type { NesneAdi } from "../sema";
import { Madalyon } from "./Susleme";
import { BASLIK_FONT } from "../fontlar";

/**
 * Kodla çizilen nesne kütüphanesi. Her nesne sakin, sürekli bir hareket taşır
 * (sabit kare yok) ve yumuşak bir yaylanmayla girer.
 * Kural: figür yok, yıldız yok, kandil yok.
 */

const C = { cizgi: RENK.yazi, altin: RENK.vurgu, altinAcik: RENK.vurguAcik, krem: RENK.krem };
const klamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type NP = { boyut: number; t: number; fps: number };

const KumSaati: React.FC<NP> = ({ boyut, t }) => {
  const akis = Math.min(1, t / 6); // 6 sn'de üst yarı boşalır
  const ustH = 58 * (1 - akis);
  const altH = 58 * akis;
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 200 200">
      <defs>
        <linearGradient id="ksAhsap" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7A4E1E" />
          <stop offset="1" stopColor="#5A3812" />
        </linearGradient>
        <clipPath id="ksUst"><path d="M60 32 L140 32 L104 96 L96 96 Z" /></clipPath>
        <clipPath id="ksAlt"><path d="M96 104 L104 104 L140 168 L60 168 Z" /></clipPath>
      </defs>
      <g clipPath="url(#ksUst)">
        <rect x="50" y={96 - ustH} width="100" height={ustH} fill={C.altinAcik} />
      </g>
      <g clipPath="url(#ksAlt)">
        <path d={`M50 168 L50 ${168 - altH * 0.7} Q100 ${168 - altH * 1.25} 150 ${168 - altH * 0.7} L150 168 Z`} fill={C.altinAcik} />
      </g>
      {akis < 1 ? <rect x="99" y="96" width="2" height={70 - altH * 0.8} fill={C.altinAcik} opacity={0.9} /> : null}
      <path d="M60 32 L140 32 L104 96 L104 104 L140 168 L60 168 L96 104 L96 96 Z" fill="rgba(255,255,255,0.25)" stroke={C.cizgi} strokeWidth={3.5} strokeLinejoin="round" />
      <rect x="44" y="18" width="112" height="14" rx="5" fill="url(#ksAhsap)" />
      <rect x="44" y="168" width="112" height="14" rx="5" fill="url(#ksAhsap)" />
      <rect x="50" y="32" width="6" height="136" fill="url(#ksAhsap)" />
      <rect x="144" y="32" width="6" height="136" fill="url(#ksAhsap)" />
    </svg>
  );
};

const Parsomen: React.FC<NP> = ({ boyut, t }) => {
  // Açık bir tomar: "aynı söz". Satırlar yavaşça parlar; tomar hiç değişmez.
  const isik = 0.18 + 0.1 * Math.sin(t * 1.3);
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 200 200">
      <defs>
        <radialGradient id="psIsik" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={C.altinAcik} stopOpacity={isik} />
          <stop offset="1" stopColor={C.altinAcik} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="psKagit" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFF9EA" />
          <stop offset="1" stopColor="#F3E6C6" />
        </linearGradient>
        <linearGradient id="psRulo" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#E9D6A6" />
          <stop offset="0.5" stopColor="#FFF6DD" />
          <stop offset="1" stopColor="#D9C08A" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="100" rx="98" ry="80" fill="url(#psIsik)" />
      <path d="M40 46 L160 46 L160 152 L40 152 Z" fill="url(#psKagit)" stroke={C.cizgi} strokeWidth="3.5" />
      {[66, 82, 98, 114, 130].map((y, i) => (
        <line key={y} x1="56" y1={y} x2={i === 4 ? 118 : 144} y2={y} stroke={C.altin} strokeWidth="3" strokeLinecap="round" opacity={0.55 + 0.25 * Math.sin(t * 1.5 - i * 0.6)} />
      ))}
      <rect x="28" y="34" width="144" height="16" rx="8" fill="url(#psRulo)" stroke={C.cizgi} strokeWidth="3.5" />
      <rect x="28" y="148" width="144" height="16" rx="8" fill="url(#psRulo)" stroke={C.cizgi} strokeWidth="3.5" />
      <circle cx="24" cy="42" r="6" fill={C.altin} />
      <circle cx="176" cy="42" r="6" fill={C.altin} />
      <circle cx="24" cy="156" r="6" fill={C.altin} />
      <circle cx="176" cy="156" r="6" fill={C.altin} />
    </svg>
  );
};

const Kronometre: React.FC<NP> = ({ boyut, t }) => {
  const aci = t * 72; // saniyede 72°
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 200 200">
      <rect x="90" y="8" width="20" height="18" rx="4" fill={C.altin} />
      <rect x="84" y="2" width="32" height="10" rx="4" fill={C.cizgi} />
      <circle cx="100" cy="112" r="80" fill={C.krem} stroke={C.cizgi} strokeWidth="7" />
      <circle cx="100" cy="112" r="70" fill="none" stroke={C.altinAcik} strokeWidth="2" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const r1 = i % 3 === 0 ? 54 : 60;
        return (
          <line
            key={i}
            x1={100 + Math.sin(a) * r1}
            y1={112 - Math.cos(a) * r1}
            x2={100 + Math.sin(a) * 66}
            y2={112 - Math.cos(a) * 66}
            stroke={i % 3 === 0 ? C.altin : C.cizgi}
            strokeWidth={i % 3 === 0 ? 5 : 3}
            strokeLinecap="round"
          />
        );
      })}
      <g transform={`rotate(${aci} 100 112)`}>
        <line x1="100" y1="120" x2="100" y2="58" stroke={C.altin} strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle cx="100" cy="112" r="7" fill={C.cizgi} />
    </svg>
  );
};

const Terazi: React.FC<NP> = ({ boyut, t }) => {
  // Sönümlenen salınım: önce sallanır, sonra dengeye oturur.
  const aci = Math.sin(t * 2.4) * 14 * Math.exp(-t * 0.55);
  const r = (aci * Math.PI) / 180;
  const sx = 100 - Math.cos(r) * 70;
  const sy = 60 - Math.sin(r) * 70;
  const dx = 100 + Math.cos(r) * 70;
  const dy = 60 + Math.sin(r) * 70;
  const kefe = (x: number, y: number) => (
    <g>
      <line x1={x} y1={y} x2={x - 26} y2={y + 60} stroke={C.cizgi} strokeWidth="2" />
      <line x1={x} y1={y} x2={x + 26} y2={y + 60} stroke={C.cizgi} strokeWidth="2" />
      <path d={`M${x - 34} ${y + 60} Q${x} ${y + 86} ${x + 34} ${y + 60} Z`} fill={C.altinAcik} stroke={C.altin} strokeWidth="3" />
    </g>
  );
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 200 200">
      <rect x="95" y="58" width="10" height="120" rx="4" fill={C.cizgi} />
      <path d="M60 186 Q100 166 140 186 Z" fill={C.cizgi} />
      <line x1={sx} y1={sy} x2={dx} y2={dy} stroke={C.altin} strokeWidth="7" strokeLinecap="round" />
      <circle cx="100" cy="60" r="9" fill={C.altin} stroke={C.cizgi} strokeWidth="3" />
      {kefe(sx, sy)}
      {kefe(dx, dy)}
    </svg>
  );
};

const Pusula: React.FC<NP> = ({ boyut, t }) => {
  // İğne arar, sonra tek yöne kilitlenir (Enbiyâ 25: hepsinin mesajı tek).
  const aci = Math.sin(t * 3.1) * 70 * Math.exp(-t * 0.7);
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="88" fill={C.krem} stroke={C.altin} strokeWidth="8" />
      <circle cx="100" cy="100" r="76" fill="none" stroke={C.cizgi} strokeWidth="2" />
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i / 24) * Math.PI * 2;
        const uz = i % 6 === 0 ? 14 : 7;
        return (
          <line key={i} x1={100 + Math.sin(a) * (74 - uz)} y1={100 - Math.cos(a) * (74 - uz)} x2={100 + Math.sin(a) * 74} y2={100 - Math.cos(a) * 74} stroke={C.cizgi} strokeWidth={i % 6 === 0 ? 3 : 1.5} />
        );
      })}
      <g transform={`rotate(${aci} 100 100)`}>
        <path d="M100 34 L112 100 L100 108 L88 100 Z" fill={C.altin} />
        <path d="M100 166 L112 100 L100 92 L88 100 Z" fill={C.cizgi} />
      </g>
      <circle cx="100" cy="100" r="8" fill={C.krem} stroke={C.cizgi} strokeWidth="3" />
    </svg>
  );
};

const Kitap: React.FC<NP> = ({ boyut, t, fps }) => {
  const isik = 0.25 + 0.15 * Math.sin(t * 1.4);
  const sayfa = interpolate((t * fps) % (3 * fps), [0, 1.2 * fps], [0, 1], { ...klamp, easing: Easing.inOut(Easing.cubic) });
  const sx = 100 - sayfa * 76;
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 200 200">
      <defs>
        <radialGradient id="ktIsik" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={C.altinAcik} stopOpacity={isik} />
          <stop offset="1" stopColor={C.altinAcik} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="86" rx="96" ry="66" fill="url(#ktIsik)" />
      <path d="M100 66 Q60 50 18 60 L18 150 Q60 140 100 156 Z" fill={C.krem} stroke={C.cizgi} strokeWidth="4" strokeLinejoin="round" />
      <path d="M100 66 Q140 50 182 60 L182 150 Q140 140 100 156 Z" fill={C.krem} stroke={C.cizgi} strokeWidth="4" strokeLinejoin="round" />
      {[80, 96, 112, 128].map((y) => (
        <g key={y}>
          <line x1="34" y1={y} x2="86" y2={y + 4} stroke={C.altin} strokeWidth="2.5" opacity="0.7" />
          <line x1="114" y1={y + 4} x2="166" y2={y} stroke={C.altin} strokeWidth="2.5" opacity="0.7" />
        </g>
      ))}
      {sayfa > 0 && sayfa < 1 ? (
        <path d={`M100 66 Q${(100 + sx) / 2} ${50 - (1 - Math.abs(sayfa - 0.5) * 2) * 22} ${sx} 60 L${sx} 150 Q${(100 + sx) / 2} 140 100 156 Z`} fill="#FFF8E6" stroke={C.cizgi} strokeWidth="3" opacity="0.95" />
      ) : null}
      <path d="M8 156 Q60 146 100 166 Q140 146 192 156 L192 166 Q140 158 100 178 Q60 158 8 166 Z" fill={C.cizgi} />
    </svg>
  );
};

const Kagit: React.FC<NP> = ({ boyut, t, fps }) => {
  const kutu = (i: number) => interpolate(t * fps, [(0.4 + i * 0.35) * fps, (0.8 + i * 0.35) * fps], [0, 1], klamp);
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 200 200">
      <path d="M40 14 L140 14 L170 44 L170 188 L40 188 Z" fill={C.krem} stroke={C.cizgi} strokeWidth="4" strokeLinejoin="round" />
      <path d="M140 14 L140 44 L170 44" fill="none" stroke={C.cizgi} strokeWidth="4" strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={kutu(i)}>
          <rect x="58" y={62 + i * 40} width="24" height="24" rx="4" fill="none" stroke={C.altin} strokeWidth="3.5" />
          <line x1="94" y1={74 + i * 40} x2={94 + 56 * kutu(i)} y2={74 + i * 40} stroke={C.cizgi} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
        </g>
      ))}
    </svg>
  );
};

const Isaret: React.FC<NP & { tur: "tik" | "carpi" | "soru" }> = ({ boyut, t, fps, tur }) => {
  const ciz = interpolate(t * fps, [0.35 * fps, 0.95 * fps], [0, 1], { ...klamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const pasif = tur === "carpi";
  const ic =
    tur === "soru" ? (
      <div style={{ fontFamily: BASLIK_FONT, fontWeight: 900, fontSize: boyut * 0.5, color: RENK.vurguAcik, translate: `0 ${Math.sin(t * 2) * boyut * 0.02}px` }}>?</div>
    ) : (
      <svg width={boyut * 0.5} height={boyut * 0.5} viewBox="0 0 100 100">
        {tur === "tik" ? (
          <path d="M18 54 L42 76 L84 26" fill="none" stroke="#F2D58A" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ciz} />
        ) : (
          <g stroke="#E9E9E3" strokeWidth="11" strokeLinecap="round" fill="none">
            <path d="M24 24 L76 76" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, ciz * 2)} />
            <path d="M76 24 L24 76" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, ciz * 2 - 1)} />
          </g>
        )}
      </svg>
    );
  return (
    <Madalyon cap={boyut} pasif={pasif} catlak={pasif}>
      {ic}
    </Madalyon>
  );
};

/** Nesneyi sahneye yerleştirir: yaylanarak girer, sonra hafifçe süzülür. */
export const Nesne: React.FC<{ ad: NesneAdi; boyut: number; baslangic?: number }> = ({ ad, boyut, baslangic = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const yerel = Math.max(0, frame - baslangic);
  const t = yerel / fps;
  const giris = spring({ frame: yerel, fps, config: { damping: 16, mass: 0.9 } });
  const suzul = Math.sin(t * 1.1) * boyut * 0.015;
  const props = { boyut, t, fps };
  let icerik: React.ReactNode;
  switch (ad) {
    case "kum-saati":
      icerik = <KumSaati {...props} />;
      break;
    case "parsomen":
      icerik = <Parsomen {...props} />;
      break;
    case "kronometre":
      icerik = <Kronometre {...props} />;
      break;
    case "terazi":
      icerik = <Terazi {...props} />;
      break;
    case "pusula":
      icerik = <Pusula {...props} />;
      break;
    case "kitap":
      icerik = <Kitap {...props} />;
      break;
    case "kagit":
      icerik = <Kagit {...props} />;
      break;
    case "madalyon":
      icerik = <Madalyon cap={boyut} />;
      break;
    case "tik":
    case "carpi":
    case "soru":
      icerik = <Isaret {...props} tur={ad} />;
      break;
  }
  if (frame < baslangic) return <div style={{ width: boyut, height: boyut }} />;
  return (
    <div
      style={{
        width: boyut,
        height: boyut,
        opacity: Math.min(1, giris * 1.4),
        scale: String(0.7 + 0.3 * giris),
        translate: `0 ${suzul + (1 - giris) * 40}px`,
        filter: "drop-shadow(0 18px 28px rgba(60,45,15,0.18))",
      }}
    >
      {icerik}
    </div>
  );
};
