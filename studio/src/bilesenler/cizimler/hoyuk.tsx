/**
 * enbiya-11 – "Bu tepe, tepe değil": tek bir höyük kesiti (dünya koordinatları).
 * Dört eski kent katmanı (alttan üste: kerpiç, taş kemer, sütunlu, surlu kule) + en üstte bugünün kenti.
 * Kahraman nesne: terazi (kefede ağır kese ↓, ekmek ↑ = haksızlık). Her katmanda aynı kırık terazi gömülü.
 * Sahneler aynı dünyayı farklı durum + kamerayla çizer: kanca → kuruldu → kırıldı → katmanlar → kesit → bugün.
 * Kural: figür yok, yıldız yok, kandil yok.
 */
import React from "react";
import { Easing, interpolate, spring } from "remotion";
import { BASLIK_FONT } from "../../fontlar";
import { K, Terazi } from "./kit";
import { Pencere } from "./hikaye";

type Props = { frame: number; fps: number; baslar: number[]; adim: number };
type Cizim = React.FC<Props>;

const kp = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const yumusak = Easing.bezier(0.16, 1, 0.3, 1);
const icDis = Easing.inOut(Easing.cubic);
/** t (sn) için [a, b] aralığında 0→1, yumuşak. */
const ara = (t: number, a: number, b: number, e = yumusak) => (t <= a ? 0 : t >= b ? 1 : e((t - a) / (b - a)));
const sn = (baslar: number[], i: number, fps: number) => (baslar[i] !== undefined ? baslar[i] / fps : Infinity);
const yayT = (t: number, bas: number, fps: number, damping = 12, mass = 0.7) =>
  t < bas ? 0 : spring({ frame: (t - bas) * fps, fps, config: { damping, mass } });

type Kam = { t: number; x: number; y: number; s: number };
/** Zaman anahtarlı kamera (aynı anahtarı iki kez yazmak = bekle). */
const kamZaman = (t: number, keys: Kam[]) => {
  if (t <= keys[0].t) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    if (t < keys[i].t) {
      const a = keys[i - 1];
      const b = keys[i];
      const q = icDis(kp((t - a.t) / (b.t - a.t)));
      return { t, x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), s: lerp(a.s, b.s, q) };
    }
  }
  return keys[keys.length - 1];
};
const kamTr = (k: { x: number; y: number; s: number }) => `translate(400 320) scale(${k.s}) translate(${-k.x} ${-k.y})`;

/* ───────────── dünya ölçüleri ───────────── */
/** Katman zeminleri (alttan üste). Her katmanın toprağı G[i]-BANT … G[i]. */
const G = [890, 750, 610, 470];
const BANT = 140;
const UST = G[3] - BANT; // 330: tepenin üst yüzü (bugünün kenti burada)
const TER_Y = (i: number) => G[i] - 58; // gömülü terazinin yeri
const TOPRAK = ["#8B6845", "#9C7A51", "#AD8B5F", "#BD9C6D"];
const TOPRAK_KOYU = ["#6E5034", "#7D603D", "#8C6E48", "#9B7D53"];
const HOYUK_YOL =
  "M 10 900 C 60 760 150 420 210 352 Q 228 330 262 330 L 538 330 Q 572 330 590 352 C 650 420 740 760 790 900 Z";

/* ───────────── küçük parçalar ───────────── */

const Kese: React.FC<{ y?: number }> = ({ y = 0 }) => (
  <g transform={`translate(0 ${y})`}>
    <path
      d="M -46 46 Q -58 6 -24 -16 L -30 -34 Q 0 -44 30 -34 L 24 -16 Q 58 6 46 46 Q 0 60 -46 46 Z"
      fill="#B98A2E"
      stroke={K.cizgi}
      strokeWidth="6"
      strokeLinejoin="round"
    />
    <path d="M -26 -18 Q 0 -10 26 -18" stroke={K.cizgi} strokeWidth="6" fill="none" strokeLinecap="round" />
    <circle cx="0" cy="18" r="15" fill={K.altinAcik} stroke={K.cizgi} strokeWidth="4" />
  </g>
);

const Ekmek: React.FC = () => (
  <g>
    <path d="M -44 40 Q -48 6 0 4 Q 48 6 44 40 Q 0 50 -44 40 Z" fill="#D9A55A" stroke={K.cizgi} strokeWidth="6" strokeLinejoin="round" />
    {[-18, 0, 18].map((x) => (
      <path key={x} d={`M ${x - 6} 18 L ${x + 6} 12`} stroke="#8A5A22" strokeWidth="5" strokeLinecap="round" />
    ))}
  </g>
);

/** Kentin ortasındaki terazi: `egim` < 0 → kese tarafı (sol) aşağı. `kese` 0–1 düşüş (1 = kefede). */
const KentTerazisi: React.FC<{ x: number; zemin: number; s?: number; egim?: number; kese?: number; ekmek?: boolean; soluk?: number; parla?: number }> = ({
  x,
  zemin,
  s = 0.42,
  egim = 0,
  kese = 1,
  ekmek = true,
  soluk = 0,
  parla = 0,
}) => {
  const pivot = zemin - 262 * s;
  return (
    <g opacity={1 - soluk}>
      {parla > 0 ? <circle cx={x} cy={pivot + 40 * s} r={110 * s + 24} fill={K.altinAcik} opacity={0.22 * parla} /> : null}
      <Terazi
        x={x}
        y={pivot}
        s={s}
        egim={egim}
        sol={kese > 0 ? <Kese y={-260 * (1 - kese)} /> : null}
        sag={ekmek ? <Ekmek /> : null}
      />
    </g>
  );
};

/** Gömülü, kırık terazi (kesitte her katmanda aynı). */
const KirikTerazi: React.FC<{ i: number; q?: number; parla?: number; ucParla?: number }> = ({ i, q = 1, parla = 0, ucParla = 0 }) => {
  if (q <= 0) return null;
  return (
    <g transform={`translate(400 ${TER_Y(i)}) rotate(-12)`} opacity={q}>
      {parla > 0 ? <circle r={70} fill={K.altinAcik} opacity={0.5 * parla} /> : null}
      <rect x="-6" y="-2" width="12" height="46" rx="3" fill="#7A4E1E" stroke={K.cizgi} strokeWidth="3.5" />
      <path d="M -40 48 Q 0 34 40 48 Z" fill="#7A4E1E" stroke={K.cizgi} strokeWidth="3.5" strokeLinejoin="round" />
      {/* kırık kol: iki parça */}
      <line x1="-62" y1="-4" x2="-6" y2="-2" stroke={K.cizgi} strokeWidth="7" strokeLinecap="round" />
      <line x1="8" y1="4" x2="60" y2="18" stroke={K.cizgi} strokeWidth="7" strokeLinecap="round" />
      <path d="M -4 -8 L 2 -2 L -3 4 L 4 10" stroke={K.altin} strokeWidth="3" fill="none" />
      <circle cx="0" cy="-2" r="7" fill={K.altin} stroke={K.cizgi} strokeWidth="3" />
      {/* sol kefe asılı, sağ kefe düşmüş */}
      <line x1="-62" y1="-4" x2="-74" y2="28" stroke={K.cizgi} strokeWidth="2.5" />
      <line x1="-62" y1="-4" x2="-50" y2="28" stroke={K.cizgi} strokeWidth="2.5" />
      <path d="M -82 28 Q -62 44 -42 28 Z" fill="#C9A56A" stroke={K.cizgi} strokeWidth="3.5" />
      <path d="M 66 44 Q 82 34 92 50 Z" fill="#C9A56A" stroke={K.cizgi} strokeWidth="3.5" transform="rotate(30 78 44)" />
      {ucParla > 0 ? (
        <g transform="translate(-62 -4)">
          <circle r={26 + 10 * ucParla} fill={K.altinAcik} opacity={0.55 * ucParla} />
          <circle r={9} fill="#FFF4D6" opacity={ucParla} />
        </g>
      ) : null}
    </g>
  );
};

/** Bina türleri (zemin y = 0, yukarı negatif). */
type Bina = { x: number; w: number; h: number; tip: "kerpic" | "kemer" | "sutun" | "kule" | "tente" | "kuyu" };
const BINALAR: Bina[][] = [
  [
    { x: 125, w: 64, h: 58, tip: "kerpic" },
    { x: 195, w: 56, h: 82, tip: "kerpic" },
    { x: 262, w: 36, h: 26, tip: "kuyu" },
    { x: 560, w: 62, h: 40, tip: "tente" },
    { x: 630, w: 60, h: 70, tip: "kerpic" },
    { x: 690, w: 50, h: 52, tip: "kerpic" },
  ],
  [
    { x: 130, w: 76, h: 74, tip: "kemer" },
    { x: 212, w: 46, h: 100, tip: "kemer" },
    { x: 575, w: 70, h: 84, tip: "kemer" },
    { x: 655, w: 62, h: 64, tip: "kemer" },
  ],
  [
    { x: 165, w: 120, h: 92, tip: "sutun" },
    { x: 630, w: 120, h: 96, tip: "sutun" },
  ],
  [
    { x: 150, w: 46, h: 122, tip: "kule" },
    { x: 218, w: 74, h: 66, tip: "kerpic" },
    { x: 582, w: 74, h: 66, tip: "kerpic" },
    { x: 650, w: 46, h: 122, tip: "kule" },
  ],
];

const BinaCiz: React.FC<{ b: Bina; ust?: boolean }> = ({ b }) => {
  const { w, h } = b;
  const l = -w / 2;
  if (b.tip === "kerpic")
    return (
      <g>
        <rect x={l} y={-h} width={w} height={h} fill="#DDBB86" stroke={K.cizgi} strokeWidth="4" />
        <line x1={l - 6} y1={-h} x2={l + w + 6} y2={-h} stroke={K.cizgi} strokeWidth="6" strokeLinecap="round" />
        <rect x={-8} y={-30} width={16} height={30} fill="#7A5A36" stroke={K.cizgi} strokeWidth="3" />
        <rect x={l + 8} y={-h + 14} width={12} height={12} fill="#5D4A33" />
      </g>
    );
  if (b.tip === "kemer")
    return (
      <g>
        <rect x={l} y={-h} width={w} height={h} fill="#D8CDB4" stroke={K.cizgi} strokeWidth="4" />
        {[0.33, 0.66].map((f) => (
          <line key={f} x1={l} y1={-h * f} x2={l + w} y2={-h * f} stroke="#B7A887" strokeWidth="2.5" />
        ))}
        <path d={`M -14 0 L -14 -26 A 14 14 0 0 1 14 -26 L 14 0 Z`} fill="#5D4A33" stroke={K.cizgi} strokeWidth="3" />
        <path d={`M ${l - 4} ${-h} L ${l + w + 4} ${-h}`} stroke={K.cizgi} strokeWidth="6" strokeLinecap="round" />
      </g>
    );
  if (b.tip === "sutun") {
    const n = 4;
    return (
      <g>
        <rect x={l} y={-10} width={w} height={10} fill="#E3D7BC" stroke={K.cizgi} strokeWidth="3.5" />
        {Array.from({ length: n }, (_, i) => {
          const cx = l + 14 + (i * (w - 28)) / (n - 1);
          return <rect key={i} x={cx - 6} y={-h + 26} width={12} height={h - 36} fill="#EFE5CC" stroke={K.cizgi} strokeWidth="3" />;
        })}
        <rect x={l - 4} y={-h + 16} width={w + 8} height={12} fill="#E3D7BC" stroke={K.cizgi} strokeWidth="3.5" />
        <path d={`M ${l - 6} ${-h + 16} L 0 ${-h - 12} L ${l + w + 6} ${-h + 16} Z`} fill="#D8CDB4" stroke={K.cizgi} strokeWidth="3.5" strokeLinejoin="round" />
      </g>
    );
  }
  if (b.tip === "kule")
    return (
      <g>
        <rect x={l} y={-h} width={w} height={h} fill="#CFC3A6" stroke={K.cizgi} strokeWidth="4" />
        {[-1, 0, 1].map((k) => (
          <rect key={k} x={k * 14 - 5} y={-h - 10} width={10} height={10} fill="#CFC3A6" stroke={K.cizgi} strokeWidth="3" />
        ))}
        <rect x={-5} y={-h + 22} width={10} height={18} fill="#5D4A33" />
      </g>
    );
  if (b.tip === "tente")
    return (
      <g>
        <line x1={l + 4} y1={0} x2={l + 4} y2={-h} stroke={K.cizgi} strokeWidth="4" />
        <line x1={l + w - 4} y1={0} x2={l + w - 4} y2={-h} stroke={K.cizgi} strokeWidth="4" />
        <path d={`M ${l - 6} ${-h + 8} L ${l + w + 6} ${-h + 8} L ${l + w - 2} ${-h - 10} L ${l + 2} ${-h - 10} Z`} fill={K.altinAcik} stroke={K.cizgi} strokeWidth="3.5" />
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={l + w * f} y1={-h - 10} x2={l + w * f} y2={-h + 8} stroke={K.altin} strokeWidth="5" />
        ))}
        <rect x={l + 8} y={-16} width={w - 16} height={16} fill="#B98A2E" stroke={K.cizgi} strokeWidth="3" />
      </g>
    );
  // kuyu
  return (
    <g>
      <rect x={l} y={-h} width={w} height={h} rx="4" fill="#C9BBA0" stroke={K.cizgi} strokeWidth="3.5" />
      <path d={`M ${l - 4} ${-h - 22} L 0 ${-h - 36} L ${l + w + 4} ${-h - 22} Z`} fill="#8A5A22" stroke={K.cizgi} strokeWidth="3" />
      <line x1={l + 3} y1={-h} x2={l + 3} y2={-h - 24} stroke={K.cizgi} strokeWidth="3" />
      <line x1={l + w - 3} y1={-h} x2={l + w - 3} y2={-h - 24} stroke={K.cizgi} strokeWidth="3" />
    </g>
  );
};

/** Canlı kent: `kur` 0–1 binalar sırayla yükselir; `cok` 0–1 çöker (batar, eğilir, solar). */
const CanliKent: React.FC<{ i: number; kur: number; cok?: number }> = ({ i, kur, cok = 0 }) => {
  if (kur <= 0 || cok >= 1) return null;
  const z = G[i];
  return (
    <g>
      {BINALAR[i].map((b, k) => {
        const q = kp(kur * 1.7 - k * 0.14);
        if (q <= 0) return null;
        const yon = b.x < 400 ? -1 : 1;
        const c = kp(cok * 1.3 - (k % 3) * 0.1);
        const tr = `translate(${b.x} ${z + 34 * c}) rotate(${yon * 9 * c}) scale(1 ${q * (1 - 0.55 * c)})`;
        return (
          <g key={k} transform={tr} opacity={1 - 0.8 * c}>
            <BinaCiz b={b} />
          </g>
        );
      })}
    </g>
  );
};

/** Gömülü kalıntılar (kesitte görünen). */
const Kalinti: React.FC<{ i: number; q?: number }> = ({ i, q = 1 }) => {
  if (q <= 0) return null;
  const z = G[i];
  const tas = "#D2C2A0";
  const parcalar: React.ReactNode[] = [];
  if (i === 0) {
    [125, 195, 630, 690].forEach((x, k) => {
      const h = [30, 44, 36, 24][k];
      parcalar.push(
        <path
          key={x}
          d={`M ${x - 28} ${z} L ${x - 28} ${z - h} L ${x - 14} ${z - h + 8} L ${x} ${z - h - 4} L ${x + 12} ${z - h + 10} L ${x + 26} ${z - h + 2} L ${x + 26} ${z} Z`}
          fill="#C9A372"
          stroke={K.cizgi}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />,
      );
    });
  } else if (i === 1) {
    parcalar.push(
      <path key="kemer" d={`M 100 ${z} L 100 ${z - 50} A 34 34 0 0 1 152 ${z - 70} L 150 ${z - 52} A 18 18 0 0 0 122 ${z - 40} L 122 ${z} Z`} fill={tas} stroke={K.cizgi} strokeWidth="3.5" strokeLinejoin="round" />,
      <rect key="b1" x={560} y={z - 26} width={40} height={26} fill={tas} stroke={K.cizgi} strokeWidth="3.5" transform={`rotate(-8 580 ${z})`} />,
      <rect key="b2" x={612} y={z - 20} width={34} height={20} fill={tas} stroke={K.cizgi} strokeWidth="3.5" />,
      <rect key="b3" x={650} y={z - 40} width={30} height={40} fill={tas} stroke={K.cizgi} strokeWidth="3.5" />,
    );
  } else if (i === 2) {
    parcalar.push(
      <g key="sutun" transform={`translate(160 ${z - 14}) rotate(-4)`}>
        <rect x={-70} y={-12} width={140} height={24} rx="10" fill="#EFE5CC" stroke={K.cizgi} strokeWidth="3.5" />
        {[-40, -10, 20, 50].map((x) => (
          <line key={x} x1={x} y1={-10} x2={x} y2={10} stroke="#C8BB9A" strokeWidth="2.5" />
        ))}
      </g>,
      <rect key="kutuk" x={622} y={z - 46} width={18} height={46} fill="#EFE5CC" stroke={K.cizgi} strokeWidth="3.5" />,
      <path key="comlek" d={`M 560 ${z} Q 548 ${z - 26} 566 ${z - 40} L 574 ${z - 30} Q 566 ${z - 16} 578 ${z} Z`} fill="#B5643A" stroke={K.cizgi} strokeWidth="3" />,
      <path key="comlek2" d={`M 588 ${z} Q 600 ${z - 20} 592 ${z - 28} L 600 ${z - 30} Q 612 ${z - 14} 604 ${z} Z`} fill="#B5643A" stroke={K.cizgi} strokeWidth="3" />,
    );
  } else {
    parcalar.push(
      <path key="kule" d={`M 128 ${z} L 128 ${z - 58} L 140 ${z - 50} L 150 ${z - 64} L 162 ${z - 54} L 172 ${z - 60} L 172 ${z} Z`} fill="#CFC3A6" stroke={K.cizgi} strokeWidth="3.5" strokeLinejoin="round" />,
      <rect key="m1" x={196} y={z - 12} width={14} height={12} fill="#CFC3A6" stroke={K.cizgi} strokeWidth="3" transform={`rotate(20 203 ${z})`} />,
      <g key="baslik" transform={`translate(630 ${z - 16}) rotate(14)`}>
        <rect x={-30} y={-16} width={60} height={14} fill="#EFE5CC" stroke={K.cizgi} strokeWidth="3.5" />
        <path d="M -24 -2 Q -30 10 -18 14 L 18 14 Q 30 10 24 -2 Z" fill="#EFE5CC" stroke={K.cizgi} strokeWidth="3.5" />
      </g>,
    );
  }
  // çanak çömlek kırıkları
  [250, 300, 500, 540].forEach((x, k) =>
    parcalar.push(<circle key={`n${k}`} cx={x + i * 7} cy={z - 18 - ((k * 23 + i * 11) % 60)} r={4} fill={TOPRAK_KOYU[i]} />),
  );
  return <g opacity={q}>{parcalar}</g>;
};

/** Toprak bandı: `dolu` 0–1 (alttan üste dolar). */
const Toprak: React.FC<{ i: number; dolu: number; t?: number }> = ({ i, dolu, t = 0 }) => {
  if (dolu <= 0) return null;
  const z = G[i];
  const ust = z - BANT * dolu;
  const dalga = dolu < 1 ? 6 : 0;
  const d = `M 0 ${z} L 0 ${ust} ${Array.from({ length: 9 }, (_, k) => `Q ${k * 100 + 50} ${ust - dalga * Math.sin(t * 3 + k)} ${(k + 1) * 100} ${ust}`).join(" ")} L 900 ${z} Z`;
  return (
    <g>
      <path d={d} fill={TOPRAK[i]} />
      <line x1="0" x2="900" y1={z} y2={z} stroke={TOPRAK_KOYU[i]} strokeWidth="6" />
    </g>
  );
};

const Ot: React.FC<{ x: number; y: number; q: number; s?: number }> = ({ x, y, q, s = 1 }) =>
  q <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * q})`}>
      <path d="M 0 0 Q -4 -18 -14 -28" stroke="#4E7A42" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M 0 0 Q 2 -24 0 -40" stroke="#5E8C4E" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M 0 0 Q 6 -16 18 -24" stroke="#4E7A42" strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
  );

/** Çatlak: terazinin dibinden kente dal dal. */
const Catlak: React.FC<{ z: number; q: number }> = ({ z, q }) => {
  if (q <= 0) return null;
  const yollar = [
    `M 400 ${z} L 372 ${z - 10} L 350 ${z + 4} L 320 ${z - 8} L 290 ${z + 2} L 250 ${z - 12} L 200 ${z - 2} L 150 ${z - 16} L 100 ${z - 4}`,
    `M 400 ${z} L 430 ${z - 8} L 452 ${z + 4} L 488 ${z - 10} L 520 ${z} L 560 ${z - 14} L 610 ${z - 4} L 660 ${z - 18} L 710 ${z - 6}`,
    `M 250 ${z - 12} L 240 ${z - 40} L 226 ${z - 52} L 220 ${z - 80}`,
    `M 560 ${z - 14} L 572 ${z - 38} L 584 ${z - 50} L 590 ${z - 76}`,
    `M 400 ${z} L 404 ${z - 40} L 396 ${z - 70} L 402 ${z - 100}`,
  ];
  return (
    <g>
      {yollar.map((d, k) => {
        const qq = kp(q * 1.6 - (k >= 2 ? 0.5 : 0));
        return qq > 0 ? (
          <path key={k} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - qq} stroke={K.cizgi} strokeWidth={k < 2 ? 6 : 4.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        ) : null;
      })}
    </g>
  );
};

/** Çöküş tozu. */
const Toz: React.FC<{ z: number; q: number }> = ({ z, q }) => {
  if (q <= 0 || q >= 1) return null;
  return (
    <g>
      {Array.from({ length: 14 }, (_, k) => {
        const x = 110 + ((k * 47) % 600);
        const y = z - 20 - q * (40 + ((k * 31) % 70));
        return <circle key={k} cx={x + Math.sin(k + q * 4) * 12} cy={y} r={8 + (k % 4) * 4 + q * 10} fill="#C9AE84" opacity={0.55 * Math.sin(Math.PI * q)} />;
      })}
    </g>
  );
};

/** Bugünün kenti (tepenin üstünde): apartman, ağaç; ortada meydan (terazi yeri). */
const BugunKent: React.FC<{ q?: number }> = ({ q = 1 }) => {
  if (q <= 0) return null;
  const z = UST;
  const apt = (x: number, w: number, h: number, k: number) => {
    const qq = kp(q * 1.6 - k * 0.15);
    return (
      <g key={x} transform={`translate(${x} ${z}) scale(1 ${qq})`}>
        <rect x={-w / 2} y={-h} width={w} height={h} fill="#F3E6C4" stroke={K.cizgi} strokeWidth="3.5" />
        {Array.from({ length: Math.floor((h - 14) / 18) }, (_, r) =>
          [-1, 1].map((c) => <rect key={`${r}${c}`} x={c * w * 0.22 - 5} y={-h + 10 + r * 18} width={10} height={9} fill="#566B61" opacity="0.75" />),
        )}
      </g>
    );
  };
  const agac = (x: number, k: number) => {
    const qq = kp(q * 1.6 - k * 0.15);
    return (
      <g key={`a${x}`} transform={`translate(${x} ${z + 3}) scale(${qq})`}>
        <rect x={-4} y={-26} width={8} height={26} fill="#7A4E1E" />
        <circle cx={0} cy={-38} r={18} fill="#5E8C4E" stroke={K.cizgi} strokeWidth="3" />
      </g>
    );
  };
  return (
    <g>
      {/* Hepsi tepe düzlüğünde (x 262–538; ağaç dipleri kenar kıvrımında, y≈332). Ortada terazi için boşluk. */}
      {agac(246, 0)}
      {apt(281, 32, 100, 1)}
      {apt(519, 32, 86, 1)}
      {agac(554, 0)}
    </g>
  );
};

/** Tepenin dışı (yeşil deri): `ac` 0–1 iki yarı yana açılır. `kes` 0–1 altın kesme çizgisi. */
const Deri: React.FC<{ id: string; ac: number; kes: number; t: number }> = ({ id, ac, kes, t }) => {
  if (ac >= 1 && kes <= 0) return null;
  const yari = (yon: -1 | 1) => (
    <g transform={`translate(${yon * 470 * ac} ${40 * ac})`} opacity={1 - kp(ac * 1.25)}>
      <g clipPath={`url(#${id}-${yon < 0 ? "sol" : "sag"})`}>
        <path d={HOYUK_YOL} fill={`url(#${id}-cim)`} stroke={K.cizgi} strokeWidth="5" />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <path
            key={k}
            d={`M ${120 + k * 95} ${430 + ((k * 61) % 380)} q 30 -10 60 0`}
            stroke="#7FA36A"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
            opacity="0.7"
          />
        ))}
        {[230, 300, 370, 430, 500, 565].map((x, k) => (
          <g key={x} transform={`translate(${x} ${UST + 2}) rotate(${Math.sin(t * 2 + k) * 6})`}>
            <path d="M 0 0 Q -3 -12 -8 -18 M 0 0 Q 1 -14 0 -22 M 0 0 Q 4 -10 9 -16" stroke="#4E7A42" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        ))}
      </g>
    </g>
  );
  const cizY = lerp(UST - 30, 920, kes);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-cim`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7E9F66" />
          <stop offset="1" stopColor="#56744A" />
        </linearGradient>
        <clipPath id={`${id}-sol`}>
          <rect x="-100" y="0" width="502" height="1000" />
        </clipPath>
        <clipPath id={`${id}-sag`}>
          <rect x="400" y="0" width="500" height="1000" />
        </clipPath>
      </defs>
      {ac < 1 ? (
        <>
          {yari(-1)}
          {yari(1)}
        </>
      ) : null}
      {kes > 0 && ac < 0.9 ? (
        <g opacity={1 - kp(ac * 1.5)}>
          <line x1="400" x2="400" y1={UST - 30} y2={cizY} stroke={K.altinAcik} strokeWidth="9" strokeLinecap="round" />
          <line x1="400" x2="400" y1={UST - 30} y2={cizY} stroke={K.altin} strokeWidth="4" strokeLinecap="round" />
          <circle cx="400" cy={cizY} r="12" fill="#FFF4D6" opacity="0.9" />
        </g>
      ) : null}
    </g>
  );
};

/** Ekran ölçeğinde sayaç: n (1–4) katman sayısı. */
const Sayac: React.FC<{ n: number; vurus: number; q?: number }> = ({ n, vurus, q = 1 }) =>
  n <= 0 || q <= 0 ? null : (
    <g transform={`translate(712 84) scale(${1 + 0.25 * Math.sin(Math.PI * kp(vurus))})`} opacity={q}>
      <circle r="50" fill={K.kagit} stroke={K.altin} strokeWidth="7" />
      <text y="19" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={800} fontSize="54" fill={K.cizgi}>
        {n}
      </text>
    </g>
  );

/** Katmanı karartma (kancada yanmamış katmanlar). */
const Karartma: React.FC<{ i: number; q: number }> = ({ i, q }) =>
  q <= 0 ? null : <rect x="0" y={G[i] - BANT} width="800" height={BANT} fill="#3B2B1C" opacity={0.55 * q} />;

const Halka: React.FC<{ y: number; q: number }> = ({ y, q }) =>
  q > 0 && q < 1 ? (
    <ellipse cx="400" cy={y} rx={120 + 260 * q} ry={30 + 50 * q} fill="none" stroke={K.altinAcik} strokeWidth={10 * (1 - q)} opacity={0.8 * (1 - q)} />
  ) : null;

/** Ortak dünya. */
type Durum = {
  dolu: number[]; // toprak 0–1, i=0..3
  kalinti: number[]; // kalıntı görünürlüğü
  kirik: number[]; // gömülü kırık terazi görünürlüğü
  parla?: number[]; // kırık terazi hâlesi
  karart?: number[]; // kancada yanmamış katman
  bugun?: number; // bugünün kenti
  zeminOtu?: number[]; // katman üstü ot (0–1)
};
const Dunya: React.FC<{ id: string; d: Durum; t: number; children?: React.ReactNode; ust?: React.ReactNode }> = ({ id, d, t, children, ust }) => (
  <g>
    <defs>
      <clipPath id={`${id}-hoyuk`}>
        <path d={HOYUK_YOL} />
        <rect x="-1600" y="896" width="4000" height="4000" />
      </clipPath>
    </defs>
    {/* düzlük ve taban toprak */}
    {/* Toprak ekranın çok dışına uzanır: Chromium maskesi içeriğin en alt satırını 1 px sızdırabiliyor
        (tam genişlikte ince çizgi); o satır böylece hep ekran dışında kalır. */}
    <rect x="-1600" y="896" width="4000" height="4000" fill="#6B4E33" />
    <rect x="-1600" y="890" width="4000" height="10" fill="#5E8C4E" />
    <g clipPath={`url(#${id}-hoyuk)`}>
      {[0, 1, 2, 3].map((i) => (
        <Toprak key={i} i={i} dolu={d.dolu[i]} t={t} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Kalinti i={i} q={d.kalinti[i]} />
          <KirikTerazi i={i} q={d.kirik[i]} parla={d.parla?.[i] ?? 0} />
          <Karartma i={i} q={d.karart?.[i] ?? 0} />
        </g>
      ))}
    </g>
    {d.zeminOtu?.map((q, i) =>
      q > 0 ? (
        <g key={i}>
          <Ot x={330} y={G[i] - BANT} q={q} s={0.8} />
          <Ot x={470} y={G[i] - BANT} q={q} s={0.7} />
        </g>
      ) : null,
    )}
    {children}
    <BugunKent q={d.bugun ?? 0} />
    {ust}
  </g>
);

const BOS = [0, 0, 0, 0];
const DOLU = [1, 1, 1, 1];

/* ───────────── 1. Kanca: "Bu tepe, tepe değil." → "Altında dört kent var." ───────────── */
const HoyukKanca: Cizim = ({ frame, fps }) => {
  const id = "hk";
  const t = frame / fps;
  const kes = interpolate(t, [0, 0.7], [0.18, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ac = ara(t, 0.3, 1.0, icDis);
  const yan = [0, 1, 2, 3].map((i) => ara(t, 0.8 + i * 0.3, 1.05 + i * 0.3));
  const n = yan.filter((q) => q > 0.05).length;
  const sonYan = n > 0 ? 0.8 + (n - 1) * 0.3 : 0;
  const ucParla = ara(t, 1.9, 2.3) * (0.75 + 0.25 * Math.sin(t * 9));
  const kam = kamZaman(t, [
    { t: 0, x: 400, y: 600, s: 0.8 },
    { t: 2.9, x: 400, y: 588, s: 0.84 },
    { t: 3.9, x: 345, y: TER_Y(3) - 6, s: 2.5 },
  ]);
  return (
    <Pencere id={id}>
      <g transform={kamTr(kam)}>
        <Dunya
          id={id}
          t={t}
          d={{ dolu: DOLU, kalinti: DOLU, kirik: DOLU, karart: yan.map((q) => 1 - q), bugun: 1 }}
          ust={
            <>
              {/* 4. katmandaki terazi ucunun parıltısı */}
              <g transform={`translate(400 ${TER_Y(3)}) rotate(-12) translate(-62 -4)`}>
                {ucParla > 0 ? (
                  <>
                    <circle r={28 + 10 * ucParla} fill={K.altinAcik} opacity={0.6 * ucParla} />
                    <circle r={16 + 22 * ucParla} fill="none" stroke="#FFF4D6" strokeWidth="4" opacity={0.7 * ucParla} />
                    <circle r={10} fill="#FFF4D6" opacity={ucParla} />
                  </>
                ) : null}
              </g>
              {[0, 1, 2, 3].map((i) => (
                <Halka key={i} y={G[i] - BANT / 2} q={ara(t, 0.8 + i * 0.3, 1.4 + i * 0.3, (x) => x)} />
              ))}
              <Deri id={id} ac={ac} kes={kes} t={t} />
            </>
          }
        />
      </g>
      <Sayac n={n} vurus={(t - sonYan) / 0.3} q={1 - ara(t, 2.9, 3.3)} />
    </Pencere>
  );
};

/* ───────────── 3. Kuruldu: kent yükselir, terazi eğilir ───────────── */
const HoyukKuruldu: Cizim = ({ frame, fps, baslar }) => {
  const id = "hku";
  const t = frame / fps;
  const b1 = sn(baslar, 1, fps);
  const kur = ara(t, 0.05, 0.85);
  const terQ = yayT(t, 0.75, fps, 11, 0.6);
  const dus = Number.isFinite(b1) ? b1 - 0.3 : 2.2;
  const kese = ara(t, dus, dus + 0.3, Easing.in(Easing.quad));
  const otur = yayT(t, dus + 0.3, fps, 7, 0.7);
  const egim = -16 * otur;
  const kam = kamZaman(t, [
    { t: 0, x: 400, y: G[0] - 95, s: 1.45 },
    { t: Math.max(1.2, dus - 0.6), x: 400, y: G[0] - 100, s: 1.5 },
    { t: Math.max(1.9, dus + 0.2), x: 400, y: G[0] - 150, s: 1.85 },
  ]);
  return (
    <Pencere id={id}>
      <g transform={kamTr(kam)}>
        <Dunya id={id} t={t} d={{ dolu: BOS, kalinti: BOS, kirik: BOS }}>
          <CanliKent i={0} kur={kur} />
          {terQ > 0 ? (
            <g transform={`translate(400 ${G[0]}) scale(${terQ}) translate(-400 ${-G[0]})`}>
              <KentTerazisi x={400} zemin={G[0]} egim={egim} kese={kese} />
            </g>
          ) : null}
        </Dunya>
      </g>
    </Pencere>
  );
};

/* ───────────── 4. Kırılıp geçti: çatlak, çöküş, toprak, ot ───────────── */
const HoyukKirildi: Cizim = ({ frame, fps, baslar }) => {
  const id = "hki";
  const t = frame / fps;
  const b0 = Math.min(sn(baslar, 0, fps), 0.6);
  const cat = ara(t, b0 + 0.15, b0 + 0.95, (x) => x);
  const cok = ara(t, b0 + 0.9, b0 + 2.1, Easing.in(Easing.quad));
  const dolu = ara(t, b0 + 1.3, b0 + 2.8, icDis);
  const ot = yayT(t, b0 + 3.3, fps, 9, 0.6);
  const kam = kamZaman(t, [
    { t: 0, x: 400, y: G[0] - 150, s: 1.75 },
    { t: b0 + 1.0, x: 400, y: G[0] - 130, s: 1.55 },
    { t: b0 + 3.0, x: 400, y: G[0] - 120, s: 1.35 },
  ]);
  const sars = cok > 0 && cok < 0.6 ? Math.sin(t * 60) * 3 * (1 - cok) : 0;
  return (
    <Pencere id={id}>
      <g transform={`translate(${sars} 0) ${kamTr(kam)}`}>
        <Dunya
          id={id}
          t={t}
          d={{ dolu: [dolu, 0, 0, 0], kalinti: [kp(cok * 1.5 - 0.4), 0, 0, 0], kirik: [kp(cok * 1.6 - 0.5), 0, 0, 0], zeminOtu: [ot, 0, 0, 0] }}
        >
          <CanliKent i={0} kur={1} cok={cok} />
          <KentTerazisi x={400} zemin={G[0] + 30 * cok} egim={-16 - 10 * cok} soluk={kp(cok * 1.4)} />
          <Catlak z={G[0]} q={cat * (1 - kp(dolu * 1.4))} />
          <Toz z={G[0]} q={ara(t, b0 + 0.95, b0 + 2.6, (x) => x)} />
        </Dunya>
      </g>
    </Pencere>
  );
};

/* ───────────── 5. Başka toplumlar: üç kent daha, hep aynı terazi ───────────── */
const DONGU: [number, number][] = [
  [0.25, 2.4],
  [2.85, 1.45],
  [4.45, 1.2],
];
const HoyukKatmanlar: Cizim = ({ frame, fps }) => {
  const id = "hkt";
  const t = frame / fps;
  const dolu = [1, 0, 0, 0];
  const kalinti = [1, 0, 0, 0];
  const kirik = [1, 0, 0, 0];
  const ot = [0, 0, 0, 0];
  const kentler: React.ReactNode[] = [];
  let n = 1;
  let vurus = 0;
  DONGU.forEach(([bas, sure], k) => {
    const i = k + 1;
    const f = (a: number, b: number, e = yumusak) => ara(t, bas + a * sure, bas + b * sure, e);
    if (t >= bas) {
      n = i + 1;
      vurus = (t - bas) / 0.3;
    }
    const kur = f(0, 0.24);
    const yuksel = f(0, 0.2, icDis); // terazi alttaki kattan yukarı kayar
    const kese = f(0.22, 0.34, Easing.in(Easing.quad));
    const otur = t < bas + 0.34 * sure ? 0 : spring({ frame: (t - bas - 0.34 * sure) * fps, fps, config: { damping: 8, mass: 0.5 } });
    const cat = f(0.42, 0.56, (x) => x);
    const cok = f(0.52, 0.74, Easing.in(Easing.quad));
    const dl = f(0.6, 0.95, icDis);
    dolu[i] = dl;
    kalinti[i] = kp(cok * 1.5 - 0.4);
    kirik[i] = kp(cok * 1.6 - 0.5);
    if (t >= bas) ot[i - 1] = 1 - kur; // alttaki ot yeni kentin zemini olur
    ot[i] = f(0.95, 1.0);
    if (t >= bas && cok < 1) {
      const zemin = lerp(TER_Y(i - 1) + 60, G[i], yuksel) + 30 * cok;
      kentler.push(
        <g key={i}>
          <CanliKent i={i} kur={kur} cok={cok} />
          <KentTerazisi x={400} zemin={zemin} egim={-16 * otur - 10 * cok} kese={kese} soluk={kp(cok * 1.4)} parla={(1 - yuksel) * 0.8} />
          <Catlak z={G[i]} q={cat * (1 - kp(dl * 1.4))} />
          <Toz z={G[i]} q={f(0.56, 0.85, (x) => x)} />
        </g>,
      );
    }
  });
  ot[0] = t < DONGU[0][0] ? 1 : 1 - ara(t, DONGU[0][0], DONGU[0][0] + 0.4);
  const kam = kamZaman(t, [
    { t: 0, x: 400, y: G[0] - 130, s: 1.3 },
    { t: DONGU[0][0] + 0.1, x: 400, y: G[1] - 120, s: 1.3 },
    { t: DONGU[1][0] - 0.25, x: 400, y: G[1] - 120, s: 1.3 },
    { t: DONGU[1][0] + 0.25, x: 400, y: G[2] - 120, s: 1.25 },
    { t: DONGU[2][0] - 0.2, x: 400, y: G[2] - 120, s: 1.25 },
    { t: DONGU[2][0] + 0.2, x: 400, y: G[3] - 120, s: 1.2 },
    { t: 5.9, x: 400, y: G[3] - 110, s: 1.2 },
    { t: 7.4, x: 400, y: 560, s: 0.95 },
  ]);
  return (
    <Pencere id={id}>
      <g transform={kamTr(kam)}>
        <Dunya id={id} t={t} d={{ dolu, kalinti, kirik, zeminOtu: ot }}>
          {kentler}
        </Dunya>
      </g>
      <Sayac n={n} vurus={vurus} q={1 - ara(t, 6.0, 6.6)} />
    </Pencere>
  );
};

/* ───────────── 6. Ders almadılar: dört terazi hizada, altın çizgi + soru ───────────── */
const HoyukKesit: Cizim = ({ frame, fps, baslar }) => {
  const id = "hks";
  const t = frame / fps;
  const b1 = sn(baslar, 1, fps);
  const parla = [0, 1, 2, 3].map((i) => {
    const a = 1.1 + i * 0.28;
    return ara(t, a, a + 0.25) * (1 - 0.6 * ara(t, a + 0.4, a + 0.9));
  });
  const cizBas = Number.isFinite(b1) ? b1 + 0.35 : 99;
  const ciz = ara(t, cizBas, cizBas + 1.4, icDis);
  const altY = TER_Y(0) + 10;
  const ustY = 272;
  const y2 = lerp(altY, ustY, ciz);
  const soru = yayT(t, cizBas + 1.35, fps, 10, 0.6);
  const kam = kamZaman(t, [
    { t: 0, x: 400, y: 560, s: 0.95 },
    { t: 1.1, x: 400, y: 590, s: 0.84 },
    { t: 10, x: 400, y: 575, s: 0.88 },
  ]);
  return (
    <Pencere id={id}>
      <g transform={kamTr(kam)}>
        <Dunya
          id={id}
          t={t}
          d={{ dolu: DOLU, kalinti: DOLU, kirik: DOLU, parla: parla.map((p, i) => Math.max(p, ciz > 0 && y2 <= TER_Y(i) ? 0.55 : 0)), bugun: 1 }}
          ust={
            <>
              {ciz > 0 ? (
                <g>
                  <line x1="400" x2="400" y1={altY} y2={y2} stroke={K.altinAcik} strokeWidth="16" strokeLinecap="round" opacity="0.6" />
                  <line x1="400" x2="400" y1={altY} y2={y2} stroke={K.altin} strokeWidth="7" strokeLinecap="round" />
                </g>
              ) : null}
              {soru > 0 ? (
                <g transform={`translate(400 ${ustY - 34}) scale(${soru})`}>
                  <circle r="40" fill={K.kagit} stroke={K.altin} strokeWidth="7" />
                  <text y="20" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={800} fontSize="56" fill={K.cizgi}>
                    ?
                  </text>
                </g>
              ) : null}
            </>
          }
        />
      </g>
    </Pencere>
  );
};

/* ───────────── 7. Sonuç: bugünün katmanı, bizim terazimiz; sonra tepe kapanır (döngü) ───────────── */
const HoyukBugun: Cizim = ({ frame, fps, baslar }) => {
  const id = "hkb";
  const t = frame / fps;
  const b1 = sn(baslar, 1, fps);
  const terQ = yayT(t, 0.7, fps, 11, 0.6);
  const egBas = Number.isFinite(b1) ? b1 : 3;
  const egil = ara(t, egBas, egBas + 0.5, icDis) * (1 - ara(t, egBas + 0.6, egBas + 1.0, icDis));
  const titre = t > egBas + 1.0 ? Math.sin(t * 7) * 1.6 * Math.max(0, 1 - (t - egBas - 1.0) / 2) : 0;
  const kapanBas = egBas + 1.0;
  const kapan = ara(t, kapanBas, kapanBas + 0.85, icDis);
  const cizgiQ = 1 - ara(t, 0, 0.9);
  const kam = kamZaman(t, [
    { t: 0, x: 400, y: 575, s: 0.88 },
    { t: 1.1, x: 400, y: UST - 60, s: 1.55 },
    { t: kapanBas, x: 400, y: UST - 66, s: 1.6 },
    { t: kapanBas + 0.85, x: 400, y: 600, s: 0.8 },
  ]);
  return (
    <Pencere id={id}>
      <g transform={kamTr(kam)}>
        <Dunya
          id={id}
          t={t}
          d={{ dolu: DOLU, kalinti: DOLU, kirik: DOLU, parla: [0.4, 0.4, 0.4, 0.4].map((p) => p * cizgiQ), bugun: 1 }}
          ust={
            <>
              {cizgiQ > 0 ? (
                <line x1="400" x2="400" y1={TER_Y(0) + 10} y2={272} stroke={K.altin} strokeWidth="7" strokeLinecap="round" opacity={cizgiQ} />
              ) : null}
              {terQ > 0 ? (
                <g transform={`translate(400 ${UST}) scale(${terQ}) translate(-400 ${-UST})`}>
                  <KentTerazisi x={400} zemin={UST} s={0.24} egim={-14 * egil + titre} kese={0} ekmek={false} parla={0.5 * (1 - egil)} />
                </g>
              ) : null}
              <Deri id={id} ac={1 - kapan} kes={0} t={t} />
            </>
          }
        />
      </g>
    </Pencere>
  );
};

export const HOYUK_CIZIMLERI = {
  "hoyuk-kanca": HoyukKanca,
  "hoyuk-kuruldu": HoyukKuruldu,
  "hoyuk-kirildi": HoyukKirildi,
  "hoyuk-katmanlar": HoyukKatmanlar,
  "hoyuk-kesit": HoyukKesit,
  "hoyuk-bugun": HoyukBugun,
} as const;
