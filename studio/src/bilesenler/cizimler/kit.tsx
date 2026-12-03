/**
 * Çizim kiti – referans videolardaki düz (flat) illüstrasyon dili:
 * koyu yeşil kontur, krem dolgu, altın vurgu, yumuşak gölge.
 * Hepsi SVG <g> parçasıdır; bir <svg viewBox="0 0 800 640"> içine konur.
 * Kural: figür yok, yıldız şekli yok (gökyüzünde yalnız nokta), kandil yok.
 */
import React from "react";
import { interpolateColors } from "remotion";
import { RENK } from "../../tema";
import { BASLIK_FONT } from "../../fontlar";

export const K = {
  cizgi: RENK.yazi,
  altin: RENK.vurgu,
  altinAcik: RENK.vurguAcik,
  krem: RENK.krem,
  kagit: "#FFF9EA",
  kagitKoyu: "#F1E3C2",
  gri: "#A9ABA2",
  griKoyu: "#7E827A",
  ikincil: RENK.ikincil,
} as const;

/**
 * Açık tomar (parşömen): "aynı söz". `parlak` 0–1 altın hâle.
 * `ac` 0–1: tomar açılır (alt rulo aşağı iner); `yaz` 0–1: satırlar soldan sağa yazılır.
 */
export const Parsomen: React.FC<{
  x: number;
  y: number;
  s?: number;
  parlak?: number;
  t?: number;
  soluk?: number;
  ac?: number;
  yaz?: number;
}> = ({ x, y, s = 1, parlak = 0, t = 0, soluk = 0, ac = 1, yaz = 1 }) => {
  const id = React.useId().replace(/:/g, "");
  const govde = 276 * ac;
  const altY = -138 + govde - 12;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - soluk * 0.5}>
      <defs>
        <radialGradient id={`h${id}`}>
          <stop offset="0" stopColor={K.altinAcik} stopOpacity={0.55 * parlak} />
          <stop offset="1" stopColor={K.altinAcik} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`k${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={K.kagit} />
          <stop offset="1" stopColor={K.kagitKoyu} />
        </linearGradient>
        <linearGradient id={`r${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#E6D09C" />
          <stop offset="0.5" stopColor="#FFF4D6" />
          <stop offset="1" stopColor="#D4B87E" />
        </linearGradient>
      </defs>
      {parlak > 0 ? <ellipse cx="0" cy="0" rx="230" ry="210" fill={`url(#h${id})`} /> : null}
      <rect x="-120" y="-138" width="240" height={Math.max(1, govde)} rx="6" fill={`url(#k${id})`} stroke={K.cizgi} strokeWidth="6" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const y0 = -92 + i * 34;
        if (y0 > altY - 14) return null;
        const son = i === 5 ? 20 : 84;
        // Satırlar sırayla yazılır.
        const q = Math.min(1, Math.max(0, yaz * 6 - i));
        if (q <= 0) return null;
        return (
          <line
            key={i}
            x1="-84"
            x2={-84 + (son + 84) * q}
            y1={y0}
            y2={y0}
            stroke={K.altin}
            strokeWidth="9"
            strokeLinecap="round"
            opacity={0.5 + 0.2 * Math.sin(t * 1.4 - i * 0.7) + 0.3 * parlak}
          />
        );
      })}
      <rect x="-142" y="-160" width="284" height="34" rx="17" fill={`url(#r${id})`} stroke={K.cizgi} strokeWidth="6" />
      <rect x="-142" y={altY} width="284" height="34" rx="17" fill={`url(#r${id})`} stroke={K.cizgi} strokeWidth="6" />
      {[-152, 152].map((cx) => (
        <React.Fragment key={cx}>
          <circle cx={cx} cy="-143" r="10" fill={K.altin} />
          <circle cx={cx} cy={altY + 17} r="10" fill={K.altin} />
        </React.Fragment>
      ))}
    </g>
  );
};

/** Asılı etiket (ip deliği + ip). Metin Montserrat 800. `soluk` 0–1 griye döner. */
export const Etiket: React.FC<{
  x: number;
  y: number;
  metin: string;
  aci?: number;
  s?: number;
  soluk?: number;
  boyut?: number;
  altin?: boolean;
}> = ({ x, y, metin, aci = 0, s = 1, soluk = 0, boyut = 34, altin = false }) => {
  const w = Math.max(160, metin.length * boyut * 0.6 + 96);
  const h = boyut * 2.1;
  const renk = interpolateColors(soluk, [0, 1], [altin ? K.altin : K.cizgi, K.griKoyu]);
  const zemin = interpolateColors(soluk, [0, 1], [altin ? "#FFF3D2" : K.krem, "#EFEDE6"]);
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
      <g filter="drop-shadow(0 10px 14px rgba(60,45,15,0.18))">
        <path
          d={`M ${-w / 2 + 34} ${-h / 2} L ${w / 2 - 14} ${-h / 2} Q ${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 14} L ${w / 2} ${h / 2 - 14} Q ${w / 2} ${h / 2} ${w / 2 - 14} ${h / 2} L ${-w / 2 + 34} ${h / 2} L ${-w / 2} 0 Z`}
          fill={zemin}
          stroke={renk}
          strokeWidth="5"
          strokeLinejoin="round"
        />
      </g>
      <circle cx={-w / 2 + 30} cy="0" r="8" fill={K.kagit} stroke={renk} strokeWidth="4" />
      <text
        x={14}
        y={boyut * 0.36}
        textAnchor="middle"
        fontFamily={BASLIK_FONT}
        fontWeight={800}
        fontSize={boyut}
        fill={renk}
      >
        {metin}
      </text>
    </g>
  );
};

/** Yuvarlak altın mühür "ŞART" (yıldız/dişli kenar yok – düz çift halka). */
export const Muhur: React.FC<{ x: number; y: number; s?: number; aci?: number; metin?: string }> = ({
  x,
  y,
  s = 1,
  aci = -12,
  metin = "ŞART",
}) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
    <circle r="78" fill="#F6E2AE" stroke={K.altin} strokeWidth="8" filter="drop-shadow(0 10px 16px rgba(120,80,10,0.28))" />
    <circle r="60" fill="none" stroke={K.altin} strokeWidth="3" strokeDasharray="4 7" />
    <text y={metin.length > 4 ? 10 : 13} textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize={metin.length > 4 ? 27 : 38} letterSpacing={metin.length > 4 ? 1 : 3} fill={K.altin}>
      {metin}
    </text>
  </g>
);

/** Büyüteç: `soluk` 0–1 griye döner. */
export const Buyutec: React.FC<{ x: number; y: number; s?: number; aci?: number; soluk?: number }> = ({
  x,
  y,
  s = 1,
  aci = -35,
  soluk = 0,
}) => {
  const c = interpolateColors(soluk, [0, 1], [K.cizgi, K.griKoyu]);
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`} filter="drop-shadow(0 12px 16px rgba(60,45,15,0.2))">
      <rect x="-14" y="70" width="28" height="120" rx="12" fill={interpolateColors(soluk, [0, 1], ["#8A5A22", K.gri])} stroke={c} strokeWidth="5" />
      <circle r="78" fill="rgba(255,253,246,0.55)" stroke={c} strokeWidth="14" />
      <path d="M -40 -38 A 52 52 0 0 1 10 -58" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" fill="none" opacity="0.8" />
    </g>
  );
};

/** Kalkan: koyu yeşil gövde, altın kenar. */
export const Kalkan: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="drop-shadow(0 14px 18px rgba(30,40,30,0.25))">
    <path d="M 0 -120 L 100 -84 L 92 20 Q 80 92 0 130 Q -80 92 -92 20 L -100 -84 Z" fill="#1F4A3E" stroke={K.altin} strokeWidth="9" strokeLinejoin="round" />
    <path d="M 0 -92 L 72 -66 L 66 16 Q 56 70 0 100 Z" fill="rgba(255,255,255,0.08)" />
  </g>
);

/** Düşünce bulutu. */
export const Bulut: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode }> = ({ x, y, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g filter="drop-shadow(0 10px 16px rgba(60,45,15,0.15))">
      <path
        d="M -150 30 Q -190 30 -190 -10 Q -190 -60 -130 -60 Q -120 -110 -60 -110 Q -20 -140 30 -110 Q 90 -130 120 -80 Q 190 -80 185 -20 Q 200 40 130 40 Q 110 80 50 66 Q 0 96 -50 66 Q -120 84 -150 30 Z"
        fill={K.krem}
        stroke={K.cizgi}
        strokeWidth="6"
        strokeLinejoin="round"
      />
    </g>
    <circle cx="-150" cy="96" r="16" fill={K.krem} stroke={K.cizgi} strokeWidth="5" />
    <circle cx="-182" cy="132" r="9" fill={K.krem} stroke={K.cizgi} strokeWidth="4" />
    {children}
  </g>
);

/** Kâğıt uçak (kontur, altın). */
export const KagitUcak: React.FC<{ x: number; y: number; s?: number; aci?: number }> = ({ x, y, s = 1, aci = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
    <path d="M -90 10 L 100 -70 L 40 80 L 10 30 Z" fill={K.krem} stroke={K.altin} strokeWidth="8" strokeLinejoin="round" />
    <path d="M 10 30 L 100 -70" stroke={K.altin} strokeWidth="6" />
    <path d="M 10 30 L 4 76 L 30 52" fill="#F3E2B8" stroke={K.altin} strokeWidth="6" strokeLinejoin="round" />
  </g>
);

/** Üst üste konmuş blok (şart üstüne şart). */
export const Blok: React.FC<{ x: number; y: number; w?: number; metin?: string; soluk?: number }> = ({
  x,
  y,
  w = 190,
  metin = "şart",
  soluk = 0,
}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect
      x={-w / 2}
      y="-30"
      width={w}
      height="60"
      rx="10"
      fill={interpolateColors(soluk, [0, 1], ["#F6E7C3", "#ECEAE3"])}
      stroke={interpolateColors(soluk, [0, 1], [K.altin, K.griKoyu])}
      strokeWidth="5"
      filter="drop-shadow(0 6px 8px rgba(60,45,15,0.16))"
    />
    <text y="11" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={800} fontSize="30" fill={interpolateColors(soluk, [0, 1], [K.altin, K.griKoyu])}>
      {metin}
    </text>
  </g>
);

/** Yuvarlak işaret rozeti: ✓ (altın) ya da ✗ (gri). */
export const IsaretRozeti: React.FC<{ x: number; y: number; s?: number; tik?: boolean; ciz?: number }> = ({
  x,
  y,
  s = 1,
  tik = true,
  ciz = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r="40" fill={tik ? K.altin : K.gri} />
    {tik ? (
      <path d="M -18 0 L -5 14 L 20 -14" stroke="#FFF" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ciz} />
    ) : (
      <path d="M -14 -14 L 14 14 M 14 -14 L -14 14" stroke="#FFF" strokeWidth="9" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ciz} />
    )}
  </g>
);

/** Basit terazi; `egim` derece (+ sağa ağır). Kefelere çocuk düğümler konur. */
export const Terazi: React.FC<{ x: number; y: number; s?: number; egim?: number; sol?: React.ReactNode; sag?: React.ReactNode }> = ({
  x,
  y,
  s = 1,
  egim = 0,
  sol,
  sag,
}) => {
  const r = (egim * Math.PI) / 180;
  const kol = 230;
  const sx = -kol * Math.cos(r);
  const sy = -kol * Math.sin(r);
  const kefe = (cx: number, cy: number, icerik: React.ReactNode) => (
    <g transform={`translate(${cx} ${cy})`}>
      <line x1="0" y1="0" x2="-70" y2="120" stroke={K.cizgi} strokeWidth="4" />
      <line x1="0" y1="0" x2="70" y2="120" stroke={K.cizgi} strokeWidth="4" />
      <path d="M -96 120 Q 0 176 96 120 Z" fill="#E8D3A2" stroke={K.cizgi} strokeWidth="6" strokeLinejoin="round" />
      <g transform="translate(0 70)">{icerik}</g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-12" y="0" width="24" height="250" rx="8" fill="#8A5A22" stroke={K.cizgi} strokeWidth="5" />
      <path d="M -90 262 Q 0 226 90 262 Z" fill="#8A5A22" stroke={K.cizgi} strokeWidth="5" />
      <line x1={sx} y1={sy} x2={-sx} y2={-sy} stroke={K.cizgi} strokeWidth="12" strokeLinecap="round" />
      <circle r="18" fill={K.altin} stroke={K.cizgi} strokeWidth="5" />
      {kefe(sx, sy, sol)}
      {kefe(-sx, -sy, sag)}
    </g>
  );
};

/** Kapalı zarf: "karşına çıkan fikir". `acik` 0–1 kapak kalkar (içinden satırlı kâğıt görünür). */
export const Zarf: React.FC<{ x: number; y: number; s?: number; aci?: number; acik?: number; parlak?: number; soluk?: number }> = ({
  x,
  y,
  s = 1,
  aci = 0,
  acik = 0,
  parlak = 0,
  soluk = 0,
}) => {
  const id = React.useId().replace(/:/g, "");
  const kontur = interpolateColors(soluk, [0, 1], [K.cizgi, K.griKoyu]);
  const dolgu = interpolateColors(soluk, [0, 1], [K.kagit, "#ECE8DE"]);
  const kapakY = -80 + (1 - acik) * 0 - acik * 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
      <defs>
        <radialGradient id={`z${id}`}>
          <stop offset="0" stopColor={K.altinAcik} stopOpacity={0.5 * parlak} />
          <stop offset="1" stopColor={K.altinAcik} stopOpacity="0" />
        </radialGradient>
      </defs>
      {parlak > 0 ? <ellipse cx="0" cy="0" rx="250" ry="200" fill={`url(#z${id})`} /> : null}
      <ellipse cx="0" cy="104" rx="150" ry="14" fill="rgba(60,50,20,0.12)" />
      {/* içindeki kâğıt (kapak açılınca yükselir) */}
      <g transform={`translate(0 ${-acik * 70})`}>
        <rect x="-110" y="-70" width="220" height="140" rx="6" fill="#FFFDF6" stroke={kontur} strokeWidth="5" />
        {[0, 1, 2].map((i) => (
          <line key={i} x1="-76" x2={i === 2 ? 10 : 76} y1={-36 + i * 28} y2={-36 + i * 28} stroke={K.altin} strokeWidth="8" strokeLinecap="round" opacity={0.7} />
        ))}
      </g>
      <rect x="-150" y="-80" width="300" height="180" rx="10" fill={dolgu} stroke={kontur} strokeWidth="6" />
      <path d="M -150 100 L 0 10 L 150 100" fill="none" stroke={kontur} strokeWidth="5" strokeLinejoin="round" opacity={0.55} />
      {/* kapak: kapalıyken aşağı üçgen, açılınca yukarı katlanır */}
      <path
        d={`M -150 ${kapakY} L 0 ${kapakY + 100 * (1 - 2 * acik)} L 150 ${kapakY} Z`}
        fill={interpolateColors(soluk, [0, 1], [K.kagitKoyu, "#E2DDD2"])}
        stroke={kontur}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      {/* mühür noktası (yuvarlak) */}
      {acik < 0.2 ? <circle cx="0" cy={kapakY + 92} r="18" fill={interpolateColors(soluk, [0, 1], [K.altin, K.gri])} stroke={kontur} strokeWidth="4" /> : null}
    </g>
  );
};
