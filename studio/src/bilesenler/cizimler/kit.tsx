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

/** Kum saati (zaman): `t` saniye; `akis` 0–1 üst hazneden alta geçen kum. Ahşap kapaklar, cam gövde. */
export const KumSaati: React.FC<{ x: number; y: number; s?: number; aci?: number; t?: number; akis?: number; soluk?: number }> = ({
  x,
  y,
  s = 1,
  aci = 0,
  t = 0,
  akis = 0.4,
  soluk = 0,
}) => {
  const kontur = interpolateColors(soluk, [0, 1], [K.cizgi, K.griKoyu]);
  const kum = interpolateColors(soluk, [0, 1], ["#D9A441", K.gri]);
  const ust = 1 - akis; // üst haznede kalan
  const ustY = -18 - 92 * ust; // üst kumun yüzeyi
  const altY = 112 - 90 * akis; // alt yığının tepesi
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`} filter="drop-shadow(0 12px 16px rgba(60,45,15,0.2))">
      <path d="M -88 -126 Q -88 -30 -10 0 Q -88 30 -88 126 L 88 126 Q 88 30 10 0 Q 88 -30 88 -126 Z" fill="rgba(255,253,246,0.7)" stroke={kontur} strokeWidth="6" strokeLinejoin="round" />
      {/* üst kum: yüzeyden boğaza daralan */}
      {ust > 0.02 ? (
        <path d={`M ${-70 * Math.min(1, ust + 0.25)} ${ustY} L ${70 * Math.min(1, ust + 0.25)} ${ustY} Q 20 -12 6 -4 L -6 -4 Q -20 -12 ${-70 * Math.min(1, ust + 0.25)} ${ustY} Z`} fill={kum} />
      ) : null}
      {/* akan ince çizgi */}
      {ust > 0.02 ? (
        <line x1="0" y1="-2" x2="0" y2={altY} stroke={kum} strokeWidth="5" strokeDasharray="10 8" strokeDashoffset={-t * 60} />
      ) : null}
      {/* alt yığın */}
      <path d={`M -80 120 Q ${-40} ${altY + 10} 0 ${altY} Q 40 ${altY + 10} 80 120 Z`} fill={kum} />
      <rect x="-112" y="-148" width="224" height="26" rx="10" fill={interpolateColors(soluk, [0, 1], ["#8A5A22", K.gri])} stroke={kontur} strokeWidth="5" />
      <rect x="-112" y="122" width="224" height="26" rx="10" fill={interpolateColors(soluk, [0, 1], ["#8A5A22", K.gri])} stroke={kontur} strokeWidth="5" />
      <path d="M -60 -110 Q -60 -60 -24 -34" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.7" />
    </g>
  );
};

/** Yapışkan not "SONRA" (1b'deki erteleme notu). Üstünde bant şeridi. */
export const SonraNotu: React.FC<{ x: number; y: number; s?: number; aci?: number; metin?: string; soluk?: number }> = ({
  x,
  y,
  s = 1,
  aci = -8,
  metin = "SONRA",
  soluk = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
    <g filter="drop-shadow(0 12px 14px rgba(60,45,15,0.25))">
      <path d="M -110 -86 L 110 -86 L 110 70 Q 80 72 70 92 L -110 92 Z" fill={interpolateColors(soluk, [0, 1], ["#F6DC8E", "#E9E5DA"])} stroke={interpolateColors(soluk, [0, 1], [K.altin, K.griKoyu])} strokeWidth="5" strokeLinejoin="round" />
    </g>
    <path d="M 110 70 Q 80 72 70 92 Q 78 74 110 70 Z" fill="#E2C16A" />
    <rect x="-46" y="-104" width="92" height="34" rx="4" fill="rgba(255,253,246,0.75)" stroke="rgba(154,100,8,0.35)" strokeWidth="2" transform="rotate(4)" />
    <text y="20" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize={metin.length > 5 ? 38 : 46} letterSpacing="2" fill={interpolateColors(soluk, [0, 1], [K.cizgi, K.griKoyu])}>
      {metin}
    </text>
    <path d="M -64 44 Q 0 34 64 44" stroke={K.altin} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
  </g>
);

/**
 * Konuşma balonu (söz, fısıltı, gülüş). Kuyruk `kuyruk` yönünde aşağıda.
 * İçine metin (`metin`) ya da üç nokta (`noktalar` 0–1 dalga evresi) konur.
 */
export const KonusmaBalonu: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  s?: number;
  aci?: number;
  kuyruk?: "sol" | "sag";
  metin?: string;
  boyut?: number;
  noktalar?: number | null;
  soluk?: number;
  koyu?: number;
}> = ({ x, y, w = 200, h = 110, s = 1, aci = 0, kuyruk = "sol", metin, boyut = 34, noktalar = null, soluk = 0, koyu = 0 }) => {
  const kontur = interpolateColors(soluk, [0, 1], [K.cizgi, K.griKoyu]);
  const dolgu = interpolateColors(soluk, [0, 1], [interpolateColors(koyu, [0, 1], [K.kagit, "#E7DDC4"]), "#ECE9E1"]);
  const kx = kuyruk === "sol" ? -w * 0.22 : w * 0.22;
  const ky = kuyruk === "sol" ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
      <g filter="drop-shadow(0 10px 14px rgba(60,45,15,0.18))">
        <path
          d={`M ${-w / 2 + 30} ${-h / 2} L ${w / 2 - 30} ${-h / 2} Q ${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 30} L ${w / 2} ${h / 2 - 30} Q ${w / 2} ${h / 2} ${w / 2 - 30} ${h / 2}
              L ${kx + 22 * -ky} ${h / 2} L ${kx - 18 * ky} ${h / 2 + 40} L ${kx - 4 * -ky} ${h / 2}
              L ${-w / 2 + 30} ${h / 2} Q ${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 30} L ${-w / 2} ${-h / 2 + 30} Q ${-w / 2} ${-h / 2} ${-w / 2 + 30} ${-h / 2} Z`}
          fill={dolgu}
          stroke={kontur}
          strokeWidth="5"
          strokeLinejoin="round"
        />
      </g>
      {metin ? (
        <text y={boyut * 0.36} textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={800} fontSize={boyut} fill={interpolateColors(soluk, [0, 1], [K.altin, K.griKoyu])}>
          {metin}
        </text>
      ) : null}
      {noktalar !== null
        ? [-1, 0, 1].map((i) => (
            <circle key={i} cx={i * 34} cy={-10 * Math.max(0, Math.sin((noktalar - i * 0.12) * Math.PI * 2))} r="11" fill={kontur} opacity={0.75} />
          ))
        : null}
    </g>
  );
};

/** Bildirim kartı: solda yuvarlak simge (zil / oyun / mesaj), sağda iki gri çizgi, köşede küçük nokta. */
export const Bildirim: React.FC<{ x: number; y: number; s?: number; aci?: number; ikon?: "zil" | "oyun" | "mesaj"; w?: number }> = ({
  x,
  y,
  s = 1,
  aci = 0,
  ikon = "zil",
  w = 250,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
    <rect x={-w / 2} y="-44" width={w} height="88" rx="24" fill="#FFFFFF" stroke={K.cizgi} strokeWidth="5" filter="drop-shadow(0 10px 14px rgba(60,45,15,0.2))" />
    <circle cx={-w / 2 + 46} cy="0" r="28" fill={K.cizgi} />
    <g transform={`translate(${-w / 2 + 46} 0)`} fill="none" stroke={K.krem} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      {ikon === "zil" ? (
        <>
          <path d="M -12 8 Q -12 -14 0 -14 Q 12 -14 12 8 L 15 11 L -15 11 Z" fill={K.krem} />
          <circle cx="0" cy="15" r="3" fill={K.krem} />
        </>
      ) : ikon === "oyun" ? (
        <>
          <rect x="-17" y="-9" width="34" height="19" rx="9" fill={K.krem} stroke="none" />
          <path d="M -9 -4 L -9 5 M -13.5 0.5 L -4.5 0.5" stroke={K.cizgi} strokeWidth="3" />
          <circle cx="7" cy="-1" r="2.5" fill={K.cizgi} stroke="none" />
          <circle cx="12" cy="3" r="2.5" fill={K.cizgi} stroke="none" />
        </>
      ) : (
        <path d="M -14 -11 L 14 -11 Q 16 -11 16 -9 L 16 6 Q 16 8 14 8 L -2 8 L -9 14 L -8 8 L -14 8 Q -16 8 -16 6 L -16 -9 Q -16 -11 -14 -11 Z" fill={K.krem} stroke="none" />
      )}
    </g>
    <line x1={-w / 2 + 92} x2={w / 2 - 30} y1="-12" y2="-12" stroke={K.ikincil} strokeWidth="10" strokeLinecap="round" opacity="0.55" />
    <line x1={-w / 2 + 92} x2={w / 2 - 90} y1="16" y2="16" stroke={K.gri} strokeWidth="10" strokeLinecap="round" opacity="0.55" />
    <circle cx={w / 2 - 8} cy="-40" r="14" fill={K.altin} stroke="#FFFFFF" strokeWidth="4" />
  </g>
);

/** Kalp (söze açık iç dünya). `soluk` griye döner, `parlak` 0–1 altın hâle. Figür değil, simge. */
export const Kalp: React.FC<{ x: number; y: number; s?: number; aci?: number; soluk?: number; parlak?: number }> = ({
  x,
  y,
  s = 1,
  aci = 0,
  soluk = 0,
  parlak = 0,
}) => {
  const id = React.useId().replace(/:/g, "");
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
      <defs>
        <radialGradient id={`k${id}`}>
          <stop offset="0" stopColor={K.altinAcik} stopOpacity={0.55 * parlak} />
          <stop offset="1" stopColor={K.altinAcik} stopOpacity="0" />
        </radialGradient>
      </defs>
      {parlak > 0 ? <circle r="150" fill={`url(#k${id})`} /> : null}
      <path
        d="M 0 70 C -40 40 -96 10 -96 -30 C -96 -64 -68 -86 -42 -86 C -20 -86 -6 -72 0 -58 C 6 -72 20 -86 42 -86 C 68 -86 96 -64 96 -30 C 96 10 40 40 0 70 Z"
        fill={interpolateColors(soluk, [0, 1], ["#D9A441", K.gri])}
        stroke={interpolateColors(soluk, [0, 1], [K.cizgi, K.griKoyu])}
        strokeWidth="6"
        strokeLinejoin="round"
        filter="drop-shadow(0 12px 14px rgba(60,45,15,0.22))"
      />
      <path d="M -60 -50 Q -64 -26 -48 -12" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" fill="none" opacity="0.55" />
    </g>
  );
};

/** Yağmur bulutu: `koyu` 0–1 açık griden koyu gri-yeşile; altı düz. */
export const YagmurBulutu: React.FC<{ x: number; y: number; s?: number; koyu?: number }> = ({ x, y, s = 1, koyu = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="drop-shadow(0 12px 16px rgba(40,50,45,0.22))">
    <path
      d="M -190 50 Q -230 50 -230 10 Q -230 -36 -176 -40 Q -170 -96 -108 -100 Q -76 -150 -10 -138 Q 50 -168 100 -116 Q 170 -126 186 -60 Q 236 -50 232 0 Q 232 50 186 50 Z"
      fill={interpolateColors(koyu, [0, 1], ["#ECEAE2", "#6F7E77"])}
      stroke={K.cizgi}
      strokeWidth="6"
      strokeLinejoin="round"
    />
    <path d="M -150 -30 Q -120 -70 -70 -66" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" fill="none" opacity={0.5 - 0.3 * koyu} />
  </g>
);

/** Şemsiye: `acik` 0–1 (kapalıyken dik ince gövde). Kubbe koyu yeşil, altın kenar. */
export const Semsiye: React.FC<{ x: number; y: number; s?: number; aci?: number; acik?: number }> = ({ x, y, s = 1, aci = 0, acik = 1 }) => {
  const w = 20 + 150 * acik; // yarı genişlik
  const h = 120 - 30 * acik;
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`} filter="drop-shadow(0 12px 14px rgba(30,40,30,0.25))">
      <path d={`M 0 ${-h} L 0 150 Q 0 176 -24 176 Q -44 176 -44 156`} stroke="#8A5A22" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path
        d={`M ${-w} 0 Q ${-w} ${-h} 0 ${-h} Q ${w} ${-h} ${w} 0 Q ${w * 0.66} ${-18 * acik} ${w / 3} 0 Q 0 ${-18 * acik} ${-w / 3} 0 Q ${-w * 0.66} ${-18 * acik} ${-w} 0 Z`}
        fill="#1F4A3E"
        stroke={K.altin}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      {acik > 0.3 ? (
        <path d={`M ${-w / 3} 0 Q ${-w / 4} ${-h * 0.7} 0 ${-h} M ${w / 3} 0 Q ${w / 4} ${-h * 0.7} 0 ${-h}`} stroke={K.altin} strokeWidth="3" fill="none" opacity={0.6 * acik} />
      ) : null}
      <circle cx="0" cy={-h - 8} r="8" fill={K.altin} />
    </g>
  );
};

/** Park bankı (yan görünüş). `islak` 0–1 altına su birikintisi, oturağa damlalar. */
export const Bank: React.FC<{ x: number; y: number; s?: number; islak?: number; t?: number }> = ({ x, y, s = 1, islak = 0, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {islak > 0 ? <ellipse cx="0" cy="62" rx={30 + 70 * islak} ry={8 + 8 * islak} fill="#9DB4BC" opacity={0.6} /> : null}
    <rect x="-72" y="-46" width="144" height="16" rx="6" fill="#B07A3A" stroke={K.cizgi} strokeWidth="5" />
    <rect x="-80" y="-6" width="160" height="16" rx="6" fill="#B07A3A" stroke={K.cizgi} strokeWidth="5" />
    <path d="M -60 10 L -66 60 M 60 10 L 66 60 M -56 -30 L -56 -6 M 56 -30 L 56 -6" stroke={K.cizgi} strokeWidth="7" strokeLinecap="round" />
    {islak > 0.2
      ? [-40, 0, 40].map((dx, i) => (
          <ellipse key={i} cx={dx} cy={-14 + ((t * 40 + i * 13) % 26)} rx="4" ry="6" fill="#7FA3B0" opacity={islak * 0.9} />
        ))
      : null}
  </g>
);

/** Ayakkabı izi (taban), `aci` yönü. */
export const AyakIzi: React.FC<{ x: number; y: number; s?: number; aci?: number; op?: number }> = ({ x, y, s = 1, aci = 0, op = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`} opacity={op}>
    <path d="M -14 -40 Q 0 -52 14 -40 Q 18 -18 12 0 Q 8 10 -8 10 Q -16 0 -16 -18 Z" fill="#8A6A44" opacity="0.85" />
    <ellipse cx="0" cy="30" rx="12" ry="14" fill="#8A6A44" opacity="0.85" />
  </g>
);

/** Steteskop: kulaklık + hortum + göğüs parçası. */
export const Steteskop: React.FC<{ x: number; y: number; s?: number; aci?: number }> = ({ x, y, s = 1, aci = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`} filter="drop-shadow(0 12px 14px rgba(30,40,30,0.22))" fill="none" strokeLinecap="round">
    <path d="M -70 -150 Q -80 -60 0 -40 Q 80 -60 70 -150" stroke={K.cizgi} strokeWidth="12" />
    <circle cx="-70" cy="-156" r="12" fill={K.altin} stroke={K.cizgi} strokeWidth="4" />
    <circle cx="70" cy="-156" r="12" fill={K.altin} stroke={K.cizgi} strokeWidth="4" />
    <path d="M 0 -40 Q 0 40 60 60 Q 130 80 120 140" stroke="#1F4A3E" strokeWidth="12" />
    <circle cx="120" cy="164" r="34" fill="#D9D6CC" stroke={K.cizgi} strokeWidth="7" />
    <circle cx="120" cy="164" r="18" fill="#FFFDF6" stroke={K.altin} strokeWidth="4" />
  </g>
);

/** Kesik ağaç gövdesi (üstten halkalar). `sayac` 0..halka kaç halkanın altınla belirdiği. */
export const AgacKesiti: React.FC<{ x: number; y: number; s?: number; halka?: number; sayac?: number }> = ({ x, y, s = 1, halka = 9, sayac = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="drop-shadow(0 14px 16px rgba(60,45,15,0.25))">
    <path d="M -190 0 L -190 110 Q 0 170 190 110 L 190 0" fill="#8A5A22" stroke={K.cizgi} strokeWidth="6" />
    <ellipse cx="0" cy="0" rx="190" ry="110" fill="#E9C98E" stroke={K.cizgi} strokeWidth="6" />
    {Array.from({ length: halka }, (_, i) => {
      const k = (i + 1) / (halka + 1);
      const yandi = sayac >= i + 1 ? 1 : Math.max(0, sayac - i);
      return (
        <ellipse
          key={i}
          cx={3 * Math.sin(i)}
          cy={2 * Math.cos(i)}
          rx={190 * k}
          ry={110 * k}
          fill="none"
          stroke={interpolateColors(yandi, [0, 1], ["#B98A4E", K.altin])}
          strokeWidth={3 + 3 * yandi}
          opacity={0.7 + 0.3 * yandi}
        />
      );
    })}
    <circle r="6" fill="#8A5A22" />
  </g>
);

/** Spor ayakkabı çifti (yan görünüş, sağa bakar). `islak` 0–1: koyulaşır, damlar, altında su birikir. */
export const AyakkabiCifti: React.FC<{ x: number; y: number; s?: number; islak?: number; t?: number; kuru?: number; tek?: boolean }> = ({
  x,
  y,
  s = 1,
  islak = 0,
  t = 0,
  kuru = 0,
  tek = false,
}) => {
  const govde = interpolateColors(islak, [0, 1], ["#2F6B58", "#1B3A31"]);
  const taban = interpolateColors(islak, [0, 1], ["#FFF9EA", "#C9CFC8"]);
  const ayak = (dx: number, dy: number, koyu: number) => (
    <g transform={`translate(${dx} ${dy})`}>
      <path
        d="M -62 18 L -62 -6 Q -60 -28 -36 -30 L -12 -32 Q 2 -50 24 -44 Q 34 -24 52 -14 Q 68 -6 66 10 L 66 18 Z"
        fill={interpolateColors(koyu, [0, 1], [govde, "#163029"])}
        stroke={K.cizgi}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <rect x="-66" y="16" width="136" height="16" rx="8" fill={taban} stroke={K.cizgi} strokeWidth="5" />
      <path d="M -2 -36 L 10 -26 M 8 -40 L 20 -30 M 18 -42 L 30 -32" stroke={K.altin} strokeWidth="4" strokeLinecap="round" />
      <path d="M -50 0 Q -30 6 -6 2" stroke={K.altin} strokeWidth="4" fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {islak > 0.05 ? (
        <g>
          <ellipse cx="0" cy="40" rx={70 + 40 * islak} ry={10 + 6 * islak} fill="#9DB4BC" opacity={0.55 * islak} />
          {[0, 1].map((i) => {
            const q = (t * 0.9 + i * 0.5) % 1;
            return <ellipse key={i} cx={-20 + i * 40} cy="40" rx={10 + 50 * q} ry={3 + 8 * q} fill="none" stroke="#7FA3B0" strokeWidth="3" opacity={islak * (1 - q)} />;
          })}
        </g>
      ) : null}
      {kuru > 0 ? <ellipse cx="0" cy="40" rx={110} ry={16} fill="rgba(240,199,96,0.35)" opacity={kuru} /> : null}
      {tek ? null : ayak(-26, -10, 0.5)}
      {ayak(20, 4, 0)}
      {islak > 0.3
        ? [-30, 10, 50].map((dx, i) => (
            <ellipse key={i} cx={dx} cy={-30 + ((t * 60 + i * 17) % 60)} rx="4" ry="7" fill="#7FA3B0" opacity={islak * 0.9} />
          ))
        : null}
    </g>
  );
};

/** Yaprak: `renk` 0 yeşil → 0.5 sarı → 1 turuncu (sararma). */
export const Yaprak: React.FC<{ x: number; y: number; s?: number; aci?: number; renk?: number }> = ({ x, y, s = 1, aci = 0, renk = 0 }) => {
  const dolgu = interpolateColors(renk, [0, 0.5, 1], ["#5E8F4E", "#D9A441", "#C46A1E"]);
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
      <path d="M 0 60 Q -58 20 -46 -30 Q -30 -70 0 -84 Q 30 -70 46 -30 Q 58 20 0 60 Z" fill={dolgu} stroke={K.cizgi} strokeWidth="5" strokeLinejoin="round" />
      <path d="M 0 78 L 0 -70 M 0 -10 L -26 -34 M 0 -10 L 26 -34 M 0 20 L -28 -2 M 0 20 L 28 -2" stroke={K.cizgi} strokeWidth="4" fill="none" strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

/** Olay yeri şeridi: çapraz bant, altın/koyu yeşil şeritli. */
export const OlayYeriSeridi: React.FC<{ x: number; y: number; w?: number; aci?: number; ac?: number }> = ({ x, y, w = 300, aci = -12, ac = 1 }) => {
  const g = w * ac;
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci})`}>
      <clipPath id={`serit-${Math.round(x)}-${Math.round(y)}`}>
        <rect x={-w / 2} y="-20" width={g} height="40" />
      </clipPath>
      <g clipPath={`url(#serit-${Math.round(x)}-${Math.round(y)})`}>
        <rect x={-w / 2} y="-20" width={w} height="40" fill="#E9B949" stroke={K.cizgi} strokeWidth="4" />
        {Array.from({ length: Math.ceil(w / 36) }, (_, i) => (
          <path key={i} d={`M ${-w / 2 + i * 36} 20 L ${-w / 2 + i * 36 + 18} -20 L ${-w / 2 + i * 36 + 32} -20 L ${-w / 2 + i * 36 + 14} 20 Z`} fill={K.cizgi} opacity={0.85} />
        ))}
      </g>
    </g>
  );
};

/**
 * Yapboz parçası yolu: merkez (0,0), kenar `c`. `kenar` = [üst, sağ, alt, sol]; 1 dışa çıkıntı,
 * -1 içe girinti, 0 düz.
 */
export const parcaYolu = (c: number, kenar: [number, number, number, number]) => {
  const h = c / 2;
  const kose: [number, number][] = [
    [-h, -h],
    [h, -h],
    [h, h],
    [-h, h],
  ];
  const normal: [number, number][] = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];
  let d = `M ${-h} ${-h}`;
  for (let k = 0; k < 4; k++) {
    const [x0, y0] = kose[k];
    const [x1, y1] = kose[(k + 1) % 4];
    const e = kenar[k];
    if (e === 0) {
      d += ` L ${x1} ${y1}`;
      continue;
    }
    const dx = (x1 - x0) / c;
    const dy = (y1 - y0) / c;
    const [nx, ny] = normal[k];
    const yuk = e * 0.24 * c;
    const p = (u: number, v: number) => `${x0 + dx * u * c + nx * v} ${y0 + dy * u * c + ny * v}`;
    d += ` L ${p(0.38, 0)}`;
    d += ` C ${p(0.34, yuk * 0.5)} ${p(0.28, yuk)} ${p(0.5, yuk)}`;
    d += ` C ${p(0.72, yuk)} ${p(0.66, yuk * 0.5)} ${p(0.62, 0)}`;
    d += ` L ${x1} ${y1}`;
  }
  return d + " Z";
};

/** "SOBE!" damgası: yuvarlak köşeli çift çerçeve (yıldız/dişli yok). `q` 0–1 iniş (büyükten küçülür). */
export const SobeDamga: React.FC<{ x: number; y: number; s?: number; aci?: number; q?: number; metin?: string }> = ({
  x,
  y,
  s = 1,
  aci = -10,
  q = 1,
  metin = "SOBE!",
}) => {
  if (q <= 0) return null;
  const olcek = s * (1 + 1.1 * (1 - Math.min(1, q)));
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${olcek})`} opacity={Math.min(1, q * 1.8)}>
      <rect x="-128" y="-52" width="256" height="104" rx="22" fill="#F6E2AE" stroke={K.altin} strokeWidth="8" filter="drop-shadow(0 10px 16px rgba(120,80,10,0.3))" />
      <rect x="-114" y="-39" width="228" height="78" rx="14" fill="none" stroke={K.altin} strokeWidth="3" />
      <text y="21" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize="62" letterSpacing="4" fill={K.altin}>
        {metin}
      </text>
    </g>
  );
};

/** Fidan: ince gövde, iki yaprak; `b` 0–1 büyüme. */
export const Fidan: React.FC<{ x: number; y: number; s?: number; b?: number }> = ({ x, y, s = 1, b = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="0" cy="6" rx="60" ry="12" fill="#C9A66B" opacity={0.5} />
    <path d={`M 0 0 L 0 ${-110 * b}`} stroke="#5E8F4E" strokeWidth="9" strokeLinecap="round" />
    {b > 0.4 ? (
      <g>
        <path d={`M 0 ${-70 * b} Q -50 ${-100 * b} -60 ${-60 * b} Q -30 ${-50 * b} 0 ${-70 * b} Z`} fill="#6FA35A" stroke={K.cizgi} strokeWidth="4" />
        <path d={`M 0 ${-100 * b} Q 50 ${-135 * b} 62 ${-92 * b} Q 30 ${-80 * b} 0 ${-100 * b} Z`} fill="#6FA35A" stroke={K.cizgi} strokeWidth="4" />
      </g>
    ) : null}
  </g>
);

/** Saat ("o an"): yuvarlak kadran, iki ibre. */
export const Saat: React.FC<{ x: number; y: number; s?: number; t?: number; parlak?: number }> = ({ x, y, s = 1, t = 0, parlak = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {parlak > 0 ? <circle r={70} fill="rgba(240,199,96,0.35)" opacity={parlak} /> : null}
    <circle r="46" fill={K.kagit} stroke={K.cizgi} strokeWidth="7" filter="drop-shadow(0 8px 10px rgba(60,45,15,0.2))" />
    <path d={`M 0 0 L ${Math.sin(t * 0.6) * 22} ${-Math.cos(t * 0.6) * 22}`} stroke={K.cizgi} strokeWidth="7" strokeLinecap="round" />
    <path d={`M 0 0 L ${Math.sin(t * 3) * 32} ${-Math.cos(t * 3) * 32}`} stroke={K.altin} strokeWidth="5" strokeLinecap="round" />
    <circle r="6" fill={K.altin} />
  </g>
);

/** Kalp ritmi ekranı (doktor): koyu çerçeve, krem ekran; çizgi dışarıdan verilir. */
export const RitimEkrani: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode }> = ({ x, y, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-130" y="-90" width="260" height="180" rx="26" fill="#1F4A3E" stroke={K.cizgi} strokeWidth="7" filter="drop-shadow(0 12px 16px rgba(30,40,30,0.25))" />
    <rect x="-108" y="-68" width="216" height="136" rx="14" fill="#FFF9EA" />
    <path d="M -40 90 L -60 130 M 40 90 L 60 130 M -80 130 L 80 130" stroke={K.cizgi} strokeWidth="8" strokeLinecap="round" />
    {children}
  </g>
);
