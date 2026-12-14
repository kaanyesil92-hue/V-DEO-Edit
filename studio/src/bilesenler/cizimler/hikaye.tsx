/**
 * enbiya-110-alim v4 – "Yağmurun hikâyesi": tek hikâye, dört sahne.
 * Hepsi aynı hikâye karesini (HikayeKaresi) kullanır: bulutlar toplanır → yağmur yağar → toprak kokusu.
 * Kareler 2. sahnede tek tek gezilir, dedektif odasında tersten okunur, âlim sahnesinde zincir
 * halkası olur, el-Alîm sahnesinde uzun bir film şeridinin aydınlık üç karesi olur.
 * Kural: figür yok (dedektif = şapkalı büyüteç), yıldız yok, kandil yok.
 */
import React from "react";
import { Easing, interpolate, interpolateColors, spring } from "remotion";
import { ARAPCA_FONT, BASLIK_FONT } from "../../fontlar";
import {
  AyakkabiCifti,
  Buyutec,
  Fidan,
  K,
  OlayYeriSeridi,
  SobeDamga,
  YagmurBulutu,
} from "./kit";

type Props = { frame: number; fps: number; baslar: number[]; adim: number };
type Cizim = React.FC<Props>;

const klamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const kp = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const yumusak = Easing.bezier(0.16, 1, 0.3, 1);
const icDis = Easing.inOut(Easing.cubic);
const an = (baslar: number[], i: number) =>
  baslar[i] !== undefined ? baslar[i] : Infinity;
/** [bas, bas+sure] saniye aralığında 0→1 (bas: kare). */
const araq = (
  frame: number,
  bas: number,
  fps: number,
  gec: number,
  sure: number,
  e = yumusak,
) =>
  Number.isFinite(bas)
    ? interpolate(frame, [bas + gec * fps, bas + (gec + sure) * fps], [0, 1], {
        ...klamp,
        easing: e,
      })
    : 0;
const yay = (
  frame: number,
  bas: number,
  fps: number,
  damping = 13,
  mass = 0.8,
) =>
  !Number.isFinite(bas) || frame < bas
    ? 0
    : spring({ frame: frame - bas, fps, config: { damping, mass } });
const damgaYay = (frame: number, bas: number, fps: number) =>
  !Number.isFinite(bas) || frame < bas
    ? 0
    : spring({ frame: frame - bas, fps, config: { damping: 11, mass: 0.55 } });
const sarsinti = (frame: number, bas: number) => {
  if (!Number.isFinite(bas)) return 0;
  return interpolate(frame - bas, [3, 6, 9, 13], [0, 1, -0.6, 0], klamp);
};
const halkaQ = (frame: number, bas: number, fps: number) =>
  Number.isFinite(bas)
    ? interpolate(frame - bas, [3, 3 + 0.7 * fps], [0, 1], klamp)
    : 0;
const Halka: React.FC<{ x: number; y: number; q: number; r?: number }> = ({
  x,
  y,
  q,
  r = 60,
}) =>
  q > 0 && q < 1 ? (
    <circle
      cx={x}
      cy={y}
      r={r + 110 * q}
      fill="none"
      stroke={K.altin}
      strokeWidth={10 * (1 - q)}
      opacity={0.6 * (1 - q)}
    />
  ) : null;

type Kam = { x: number; y: number; s: number };
/** Durum kameraları: her yeni durumda öncekinden 0,8 sn'de süzülür. */
const kamera = (
  frame: number,
  fps: number,
  baslar: number[],
  keys: Kam[],
  sure = 0.8,
  gec: number[] = [],
): Kam => {
  let kam = keys[0];
  for (let i = 1; i < keys.length; i++) {
    const b = an(baslar, i);
    if (!Number.isFinite(b)) break;
    const y = (frame - b) / fps - (gec[i] ?? 0);
    if (y <= 0) break;
    const q = icDis(kp(y / sure));
    kam = {
      x: lerp(kam.x, keys[i].x, q),
      y: lerp(kam.y, keys[i].y, q),
      s: lerp(kam.s, keys[i].s, q),
    };
  }
  return kam;
};
const kamTr = (k: Kam) =>
  `translate(400 320) scale(${k.s}) translate(${-k.x} ${-k.y})`;

/* ───────────── ortak parçalar ───────────── */

/** Yumuşak kenarlı pencere: çizim 800×640 alanın dışına (yazı alanına) taşmaz. id her çizimde ayrı. */
export const Pencere: React.FC<{ id: string; children: React.ReactNode }> = ({
  id,
  children,
}) => (
  <g>
    <defs>
      <filter id={`${id}-yumusak`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="18" />
      </filter>
      <mask
        id={`${id}-maske`}
        maskUnits="userSpaceOnUse"
        x="-200"
        y="-200"
        width="1200"
        height="1040"
      >
        <rect
          x="0"
          y="-20"
          width="800"
          height="660"
          rx="56"
          fill="#FFFFFF"
          filter={`url(#${id}-yumusak)`}
        />
      </mask>
    </defs>
    <g mask={`url(#${id}-maske)`}>{children}</g>
  </g>
);

/** Şapkalı büyüteç: dedektif (insan çizilmez). `soluk` 1 → gri çömez, `sapka` 0 → şapkasız. */
const Dedektif: React.FC<{
  x: number;
  y: number;
  s?: number;
  aci?: number;
  soluk?: number;
  sapka?: number;
}> = ({ x, y, s = 1, aci = -25, soluk = 0, sapka = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
    <Buyutec x={0} y={0} s={1} aci={0} soluk={soluk} />
    {sapka > 0 ? (
      <g transform={`translate(0 -84) rotate(${-aci * 0.55}) scale(${sapka})`}>
        <path
          d="M -56 -6 L -46 -70 Q 0 -90 46 -70 L 56 -6 Z"
          fill="#33463D"
          stroke={K.cizgi}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M -22 -74 Q 0 -60 22 -74"
          stroke="#22302A"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="-55" y="-26" width="110" height="16" fill={K.altin} />
        <path
          d="M -98 0 Q 0 -26 98 0 Q 0 16 -98 0 Z"
          fill="#33463D"
          stroke={K.cizgi}
          strokeWidth="5"
          strokeLinejoin="round"
        />
      </g>
    ) : null}
  </g>
);

/** Küçük etiket hapı (ÖNCE / AN / SONRA). */
const Hap: React.FC<{
  x: number;
  y: number;
  metin: string;
  q?: number;
  s?: number;
  koyu?: boolean;
}> = ({ x, y, metin, q = 1, s = 1, koyu = false }) =>
  q <= 0 ? null : (
    <g
      transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * q)})`}
      opacity={Math.min(1, q * 1.6)}
    >
      <rect
        x={-18 - metin.length * 12}
        y="-26"
        width={36 + metin.length * 24}
        height="52"
        rx="26"
        fill={koyu ? K.altin : "#FFF9EA"}
        stroke={K.altin}
        strokeWidth="5"
        filter="drop-shadow(0 6px 10px rgba(60,45,15,0.2))"
      />
      <text
        y="11"
        textAnchor="middle"
        fontFamily={BASLIK_FONT}
        fontWeight={900}
        fontSize="32"
        letterSpacing="2"
        fill={koyu ? "#FFF9EA" : K.altin}
      >
        {metin}
      </text>
    </g>
  );

/** Eğik yağmur çizgileri (yerel kutuda). */
const YagmurCizgi: React.FC<{
  t: number;
  op: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  n?: number;
  k?: number;
}> = ({ t, op, x0, x1, y0, y1, n = 26, k = 1 }) =>
  op <= 0.01 ? null : (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const hiz = 1.3 + (i % 5) * 0.12;
        const p = (((t * hiz + i * 0.173) % 1) + 1) % 1;
        const y = y0 + (y1 - y0) * p;
        const x =
          x0 +
          ((((i * 97.3) % (x1 - x0)) + (x1 - x0)) % (x1 - x0)) -
          (y - y0) * 0.16;
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x - 6 * k}
            y2={y + 30 * k}
            stroke="#6F98A6"
            strokeWidth={5 * k}
            strokeLinecap="round"
            opacity={0.8}
          />
        );
      })}
    </g>
  );

/** Yükselen kıvrımlı çizgiler (toprak kokusu / buhar). */
const Kivrim: React.FC<{
  x: number;
  y: number;
  h: number;
  t: number;
  op: number;
  renk: string;
  i: number;
  w?: number;
}> = ({ x, y, h, t, op, renk, i, w = 7 }) =>
  op <= 0.01 ? null : (
    <path
      d={`M ${x} ${y} C ${x - 26} ${y - h * 0.25} ${x + 26} ${y - h * 0.45} ${x} ${y - h * 0.62} C ${x - 22} ${y - h * 0.78} ${x + 18} ${y - h * 0.9} ${x + 4} ${y - h}`}
      stroke={renk}
      strokeWidth={w}
      fill="none"
      strokeLinecap="round"
      strokeDasharray="22 16"
      strokeDashoffset={t * 46 + i * 13}
      opacity={op * (0.75 + 0.25 * Math.sin(t * 2.2 + i))}
    />
  );

const Gunes: React.FC<{
  x: number;
  y: number;
  t: number;
  op?: number;
  r?: number;
}> = ({ x, y, t, op = 1, r = 44 }) =>
  op <= 0.01 ? null : (
    <g opacity={op}>
      <circle
        cx={x}
        cy={y}
        r={r * 1.6 + 5 * Math.sin(t * 2)}
        fill="rgba(240,199,96,0.28)"
      />
      <circle
        cx={x}
        cy={y}
        r={r}
        fill="#F0C760"
        stroke={K.altin}
        strokeWidth="5"
      />
    </g>
  );

const DAG = "M 20 122 L 150 -26 Q 170 -46 190 -26 L 310 122 Z";
const TEPE =
  "M -270 118 Q -120 78 0 110 Q 140 138 270 102 L 270 230 L -270 230 Z";

export type KareTur =
  | "deniz"
  | "buhar"
  | "once"
  | "an"
  | "sonra"
  | "fidan"
  | "agac";

/**
 * Hikâye karesinin içeriği: 520×440 tasarım kutusu, merkez (0,0); kırpma çağıranda.
 * `q` karenin kendi ilerlemesi (toplanma / yağış / koku); `peek` (yalnız "once") kara bulutun
 * dağın ardından görünen ucu; `ayakkabi` (yalnız "once") çalının ardından görünen ayakkabı ucu.
 */
export const KareIcerik: React.FC<{
  tur: KareTur;
  t: number;
  q: number;
  peek?: number;
  ayakkabi?: number;
}> = ({ tur, t, q, peek = 0, ayakkabi = 0 }) => {
  const gok =
    tur === "once"
      ? interpolateColors(q, [0, 1], ["#DCEAE8", "#AFBDB9"])
      : tur === "an"
        ? "#A7B5B1"
        : tur === "sonra"
          ? interpolateColors(q, [0, 1], ["#C9D6D2", "#E3EEE6"])
          : "#E2EEEA";
  const zemin = (
    <path
      d={TEPE}
      fill={tur === "an" || tur === "sonra" ? "#6E9459" : "#82A86C"}
      stroke={K.cizgi}
      strokeWidth="6"
      strokeLinejoin="round"
    />
  );
  const dag = (
    <path
      d={DAG}
      fill={tur === "an" ? "#7E928A" : "#93AE8D"}
      stroke={K.cizgi}
      strokeWidth="6"
      strokeLinejoin="round"
    />
  );
  return (
    <g>
      <rect x="-270" y="-230" width="540" height="460" fill={gok} />
      {tur === "deniz" || tur === "buhar" ? (
        <g>
          <Gunes x={-150} y={-120} t={t} />
          <rect
            x="-270"
            y={tur === "deniz" ? 30 : 100}
            width="540"
            height="220"
            fill="#7FA9B5"
            stroke={K.cizgi}
            strokeWidth="6"
          />
          {[0, 1, 2].map((i) => {
            const y0 = (tur === "deniz" ? 70 : 140) + i * 42;
            const dx = ((t * 40 + i * 50) % 80) - 80;
            return (
              <path
                key={i}
                d={`M ${-280 + dx} ${y0} q 20 -12 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0`}
                stroke="#D8ECEF"
                strokeWidth="5"
                fill="none"
                opacity={0.8}
              />
            );
          })}
          {[-120, 0, 120].map((x, i) => (
            <Kivrim
              key={i}
              x={x}
              y={tur === "deniz" ? 24 : 94}
              h={tur === "deniz" ? 130 : 170}
              t={t}
              op={0.9}
              renk="#FFFFFF"
              i={i}
              w={8}
            />
          ))}
          {tur === "buhar" ? (
            <g
              opacity={0.55 + 0.45 * q}
              transform={`translate(${Math.sin(t * 0.7) * 10} 0)`}
            >
              <YagmurBulutu
                x={20}
                y={-120}
                s={0.5 + 0.08 * q}
                koyu={0.15 + 0.2 * q}
              />
            </g>
          ) : null}
        </g>
      ) : null}
      {tur === "once" ? (
        <g>
          <Gunes x={-150} y={-130} t={t} op={1 - q * 0.85} />
          {/* kara bulutun ucu: dağın ardından */}
          <g
            transform={`translate(${lerp(172, 60, q) + Math.sin(t * 0.8) * 4} ${lerp(lerp(70, -6, peek), -120, q)})`}
          >
            <YagmurBulutu x={0} y={0} s={0.5} koyu={lerp(0.85, 1, q)} />
          </g>
          {dag}
          <g
            transform={`translate(${lerp(-460, -100, q) + Math.sin(t * 0.9) * 4} -118)`}
          >
            <YagmurBulutu x={0} y={0} s={0.48} koyu={lerp(0.5, 0.95, q)} />
          </g>
          {zemin}
          {[0, 1, 2].map((i) => {
            const x = ((t * 170 + i * 210) % 700) - 350;
            return (
              <path
                key={i}
                d={`M ${x} ${-30 + i * 46} q 30 -14 60 0 t 60 0`}
                stroke="#FFFFFF"
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
                opacity={q * 0.75}
              />
            );
          })}
          {/* çalı + ardındaki ayakkabı ucu */}
          {ayakkabi > 0 ? (
            <AyakkabiCifti
              x={lerp(-122, -64, ayakkabi)}
              y={95}
              s={0.62}
              t={t}
              tek
            />
          ) : null}
          <g
            transform={`translate(-110 118) rotate(${Math.sin(t * 3) * 3 * q})`}
          >
            <circle
              cx="-34"
              cy="-30"
              r="38"
              fill="#4F7F46"
              stroke={K.cizgi}
              strokeWidth="6"
            />
            <circle
              cx="30"
              cy="-32"
              r="36"
              fill="#4F7F46"
              stroke={K.cizgi}
              strokeWidth="6"
            />
            <circle
              cx="0"
              cy="-58"
              r="42"
              fill="#5E8F4E"
              stroke={K.cizgi}
              strokeWidth="6"
            />
            <circle cx="0" cy="-30" r="36" fill="#5E8F4E" />
          </g>
          {[-40, 60, 210].map((x, i) => (
            <path
              key={i}
              d={`M ${x} 140 q -6 -22 -14 -30 M ${x} 140 q 2 -24 0 -36 M ${x} 140 q 8 -20 16 -28`}
              stroke="#4F7F46"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
              transform={`rotate(${Math.sin(t * 4 + i) * 10 * q} ${x} 140)`}
            />
          ))}
        </g>
      ) : null}
      {tur === "an" ? (
        <g>
          {dag}
          {zemin}
          {[
            { x: -120, y: 168, r: 70 },
            { x: 110, y: 186, r: 62 },
          ].map((p, i) => (
            <g key={i}>
              <ellipse
                cx={p.x}
                cy={p.y}
                rx={p.r * (0.5 + 0.5 * q)}
                ry={11}
                fill="#9DB9C2"
                stroke={K.cizgi}
                strokeWidth="3"
                opacity={0.9 * q}
              />
              {[0, 1].map((j) => {
                const f = (t * 1.4 + i * 0.37 + j * 0.5) % 1;
                return (
                  <ellipse
                    key={j}
                    cx={p.x + (j ? 20 : -18)}
                    cy={p.y}
                    rx={6 + 34 * f}
                    ry={2 + 7 * f}
                    fill="none"
                    stroke="#E6F2F4"
                    strokeWidth="3"
                    opacity={(1 - f) * q}
                  />
                );
              })}
            </g>
          ))}
          <YagmurCizgi t={t} op={q} x0={-250} x1={290} y0={-120} y1={190} />
          <g transform={`translate(${Math.sin(t * 0.7) * 8} 0)`}>
            <YagmurBulutu x={-70} y={-150} s={0.62} koyu={1} />
            <YagmurBulutu x={120} y={-130} s={0.52} koyu={0.92} />
          </g>
        </g>
      ) : null}
      {tur === "sonra" ? (
        <g>
          <Gunes x={160} y={-140} t={t} op={0.4 + 0.6 * q} />
          <g
            opacity={1 - q * 0.6}
            transform={`translate(${-q * 120} ${-q * 20})`}
          >
            <YagmurBulutu x={-80} y={-150} s={0.46} koyu={0.5} />
          </g>
          {dag}
          {zemin}
          <path
            d="M -230 232 Q -130 140 0 150 Q 130 140 230 232 Z"
            fill="#7A5A38"
            stroke={K.cizgi}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {[-150, -40, 70, 170].map((x, i) => (
            <circle
              key={i}
              cx={x}
              cy={196 - (i % 2) * 12}
              r="6"
              fill="#E6F2F4"
              opacity={0.5 + 0.5 * Math.sin(t * 3 + i)}
            />
          ))}
          {[-110, 0, 110].map((x, i) => (
            <Kivrim
              key={i}
              x={x}
              y={146}
              h={210}
              t={t}
              op={q}
              renk="#C9A66B"
              i={i}
            />
          ))}
          {[
            { x: -160, y: 182 },
            { x: 40, y: 170 },
            { x: 160, y: 184 },
          ].map((p, i) => (
            <Fidan
              key={i}
              x={p.x}
              y={p.y}
              s={0.42}
              b={kp(q * 1.4 - i * 0.15)}
            />
          ))}
        </g>
      ) : null}
      {tur === "fidan" || tur === "agac" ? (
        <g>
          <Gunes x={-150} y={-130} t={t} />
          {dag}
          {zemin}
          {tur === "fidan" ? (
            <Fidan x={0} y={150} s={1.15} b={1} />
          ) : (
            <g
              transform={`translate(0 140) rotate(${Math.sin(t * 0.8) * 1.2} 0 -120)`}
            >
              <path
                d="M -24 4 L -16 -120 L 16 -120 L 24 4 Z"
                fill="#8A5A22"
                stroke={K.cizgi}
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <circle
                cx="-72"
                cy="-150"
                r="64"
                fill="#4F7F46"
                stroke={K.cizgi}
                strokeWidth="6"
              />
              <circle
                cx="72"
                cy="-150"
                r="64"
                fill="#4F7F46"
                stroke={K.cizgi}
                strokeWidth="6"
              />
              <circle
                cx="0"
                cy="-205"
                r="84"
                fill="#5E8F4E"
                stroke={K.cizgi}
                strokeWidth="6"
              />
              <circle cx="0" cy="-150" r="66" fill="#5E8F4E" />
              {[
                [-80, -150],
                [-20, -230],
                [40, -170],
                [90, -130],
                [-40, -120],
                [30, -250],
              ].map(([x, y], i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={15}
                  fill="#D9774A"
                  stroke={K.cizgi}
                  strokeWidth="4"
                />
              ))}
            </g>
          )}
        </g>
      ) : null}
    </g>
  );
};

/** Çerçeveli hikâye karesi (kırpılmış içerik). `karanlik` 1 → koyu perde + "?". */
const HikayeKaresi: React.FC<{
  id: string;
  x: number;
  y: number;
  s?: number;
  tur: KareTur;
  t: number;
  q: number;
  peek?: number;
  ayakkabi?: number;
  karanlik?: number;
  w?: number;
  h?: number;
  rx?: number;
  cerceve?: number;
}> = ({
  id,
  x,
  y,
  s = 1,
  tur,
  t,
  q,
  peek,
  ayakkabi,
  karanlik = 0,
  w = 520,
  h = 440,
  rx = 30,
  cerceve = 8,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <clipPath id={id}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={rx} />
    </clipPath>
    <rect
      x={-w / 2 - 10}
      y={-h / 2 - 10}
      width={w + 20}
      height={h + 20}
      rx={rx + 8}
      fill="#FFF9EA"
      filter="drop-shadow(0 16px 22px rgba(60,45,15,0.22))"
    />
    <g clipPath={`url(#${id})`}>
      <g transform={`scale(${Math.max(w / 520, h / 440)})`}>
        <KareIcerik tur={tur} t={t} q={q} peek={peek} ayakkabi={ayakkabi} />
      </g>
      {karanlik > 0 ? (
        <g opacity={karanlik}>
          <rect
            x={-w / 2}
            y={-h / 2}
            width={w}
            height={h}
            fill="#22392F"
            opacity={0.86}
          />
          <text
            y={h * 0.16}
            textAnchor="middle"
            fontFamily={BASLIK_FONT}
            fontWeight={900}
            fontSize={h * 0.5}
            fill={K.altin}
            opacity={0.75}
          >
            ?
          </text>
        </g>
      ) : null}
    </g>
    <rect
      x={-w / 2}
      y={-h / 2}
      width={w}
      height={h}
      rx={rx}
      fill="none"
      stroke={K.cizgi}
      strokeWidth={cerceve}
    />
  </g>
);

/* ───────────── 2. sahne: YAĞMURUN HİKÂYESİ ───────────── */

/**
 * 0 güneşli tepe; büyüteç gezinir, çalının ardından ayakkabı ucu görünür (saklambaç) ·
 * 1 ayakkabı çekilir, dağın ardından kara bulutun ucu görünür, büyüteç ona kilitlenir ·
 * 2 kamera geri çekilir: bu bir hikâye karesi (ÖNCE) – bulutlar toplanır, rüzgâr çıkar ·
 * 3 altın ip boyunca ikinci kareye (AN): yağmur · 4 üçüncü kareye (SONRA): toprak kokusu, filizler.
 */
const YagmurHikayesi: Cizim = ({ frame, fps, baslar: yazi }) => {
  // yazıda 3 adım; çizimde 5 durum: 3. adımın içinde ÖNCE → AN (+1,1 sn) → SONRA (+2,2 sn)
  const b2 = an(yazi, 2);
  const baslar = Number.isFinite(b2) ? [...yazi.slice(0, 3), b2 + 1.1 * fps, b2 + 2.2 * fps] : yazi;
  const t = frame / fps;
  const S = (i: number) => an(baslar, i);
  const giris = S(0) < 0 ? 1 : yay(frame, 0, fps, 16);
  const KX = [0, 640, 1280];
  const kam = kamera(
    frame,
    fps,
    baslar,
    [
      { x: 10, y: 14, s: 1.76 },
      { x: 10, y: 4, s: 1.76 },
      { x: 0, y: -10, s: 1.18 },
      { x: KX[1], y: -10, s: 1.18 },
      { x: KX[2], y: -10, s: 1.18 },
    ],
    0.75,
  );
  const ayakkabiCik = araq(
    frame,
    0,
    fps,
    0.35,
    0.45,
    Easing.out(Easing.back(1.6)),
  );
  const ayakkabiGir = araq(frame, S(1), fps, 0.0, 0.3);
  const ayakkabi = Math.max(0, ayakkabiCik - ayakkabiGir);
  const peek = araq(frame, S(1), fps, 0.15, 0.5, Easing.out(Easing.back(1.4)));
  const topla = araq(frame, S(2), fps, 0.1, 1.2, icDis);
  const yag = araq(frame, S(3), fps, 0.1, 0.6);
  const koku = araq(frame, S(4), fps, 0.05, 0.9, icDis);
  // büyüteç: gezinir → ayakkabıya kilitlenir → bulut ucuna gider → çekilir
  const kilit1 = araq(frame, 0, fps, 0.55, 0.5, icDis);
  const kilit2 = araq(frame, S(1), fps, 0.2, 0.6, icDis);
  const lensCik = araq(frame, S(2), fps, 0, 0.45);
  const gx = -10 + Math.sin(t * 2.1) * 80;
  const gy = -40 + Math.cos(t * 1.7) * 30;
  const lx = lerp(lerp(gx, -40, kilit1), 176, kilit2);
  const ly = lerp(lerp(gy, 14, kilit1), -44, kilit2);
  const haleQ = Number.isFinite(S(1))
    ? ((frame - S(1)) / fps - 0.75) * 0.9
    : -1;
  const etiketQ = [S(2), S(3), S(4)].map((b) =>
    yay(frame, Number.isFinite(b) ? b + 0.35 * fps : Infinity, fps, 12),
  );
  return (
    <Pencere id="yh-pencere">
      <g opacity={Math.min(1, giris * 1.6)}>
        <g transform={kamTr(kam)}>
          {/* altın ip: kareleri birbirine bağlar */}
          <path
            d={`M ${KX[0]} 0 L ${KX[2]} 0`}
            stroke={K.altin}
            strokeWidth="10"
            strokeLinecap="round"
          />
          {[1, 2].map((i) => (
            <g key={i} transform={`translate(${KX[i] - 320} 0)`}>
              <circle r="16" fill={K.altin} stroke="#FFF9EA" strokeWidth="5" />
              <path
                d="M -6 -9 L 6 0 L -6 9"
                stroke="#FFF9EA"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          ))}
          <HikayeKaresi
            id="yh-kare-0"
            x={KX[0]}
            y={0}
            tur="once"
            t={t}
            q={topla}
            peek={peek}
            ayakkabi={ayakkabi}
          />
          <HikayeKaresi id="yh-kare-1" x={KX[1]} y={0} tur="an" t={t} q={yag} />
          <HikayeKaresi
            id="yh-kare-2"
            x={KX[2]}
            y={0}
            tur="sonra"
            t={t}
            q={koku}
          />
          {["ÖNCE", "AN", "SONRA"].map((m, i) => (
            <Hap
              key={m}
              x={KX[i] - 150}
              y={-196}
              metin={m}
              q={etiketQ[i]}
              koyu
            />
          ))}
          {/* bulut ucu halesi */}
          {haleQ > 0 && topla < 0.5 ? (
            <circle
              cx={176}
              cy={-44}
              r={54 + 30 * (haleQ % 1)}
              fill="none"
              stroke={K.altin}
              strokeWidth="6"
              opacity={(1 - (haleQ % 1)) * 0.8 * (1 - topla * 2)}
            />
          ) : null}
          {lensCik < 1 ? (
            <g
              opacity={1 - lensCik}
              transform={`translate(0 ${lensCik * -40})`}
            >
              <Buyutec x={lx + 30} y={ly + 30} s={0.42} aci={-30} />
            </g>
          ) : null}
        </g>
      </g>
    </Pencere>
  );
};

/* ───────────── 3. sahne: DEDEKTİF ───────────── */

const PENCERE = { x0: 440, x1: 700, y0: 70, y1: 330 };

/** Kanat: menteşe `hx`'te; `acik` 1'de odaya doğru dönmüş (dar, eğik), 0'da kapalı. */
const Kanat: React.FC<{ hx: number; yon: 1 | -1; acik: number }> = ({
  hx,
  yon,
  acik,
}) => {
  const w = 130 * (1 - 0.78 * acik);
  const e = 26 * acik;
  const xs = hx + yon * w;
  const { y0, y1 } = PENCERE;
  return (
    <g>
      <path
        d={`M ${hx} ${y0} L ${xs} ${y0 - e} L ${xs} ${y1 + e} L ${hx} ${y1} Z`}
        fill="rgba(210,232,236,0.55)"
        stroke={K.cizgi}
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path
        d={`M ${(hx + xs) / 2} ${y0 - e / 2} L ${(hx + xs) / 2} ${y1 + e / 2} M ${hx} ${(y0 + y1) / 2} L ${xs} ${(y0 + y1) / 2}`}
        stroke={K.cizgi}
        strokeWidth="5"
      />
      <path
        d={`M ${hx + yon * 14} ${y0 + 30} L ${hx + yon * w * 0.4} ${y0 + 12}`}
        stroke="#FFFFFF"
        strokeWidth="6"
        strokeLinecap="round"
        opacity={0.6}
      />
    </g>
  );
};

/**
 * Oda: yer ıslak, pencere açık, perde savrulur. 0 usta (şapkalı altın büyüteç) gelir, olay yeri şeridi ·
 * 1 çömez (gri büyüteç) yalnız su birikintisine bakar · 2 usta geçmişi çözer: birikinti (SONRA) →
 * pencere pervazı damlaları (AN) → dışarıda uzaklaşan bulut (ÖNCE), SOBE! · 3 yeni kara bulutlar gelir,
 * pencere kapanır, yağmur cama vurur, içerisi kuru kalır, SOBE!
 */
const Dedektif2: Cizim = ({ frame, fps, baslar: yazi }) => {
  // yazıda 3 adım; çizimde 4 durum: 2. adımda önce çömez, +1,4 sn'de usta geçmişi çözer
  const b1 = an(yazi, 1);
  const baslar = Number.isFinite(b1) ? [yazi[0], b1, b1 + 1.4 * fps, ...yazi.slice(2)] : yazi;
  const t = frame / fps;
  const S = (i: number) => an(baslar, i);
  const giris = S(0) < 0 ? 1 : yay(frame, 0, fps, 16);
  const kam = kamera(frame, fps, baslar, [
    { x: 400, y: 320, s: 1.0 },
    { x: 470, y: 420, s: 1.18 },
    { x: 410, y: 300, s: 1.0 },
    { x: 500, y: 270, s: 1.08 },
  ]);
  const kapan = Number.isFinite(S(3))
    ? frame < S(3) + 0.9 * fps
      ? 0
      : spring({
          frame: frame - S(3) - 0.9 * fps,
          fps,
          config: { damping: 12, mass: 0.7 },
        })
    : 0;
  const acik = 1 - Math.min(1, kapan);
  const seritAc = araq(frame, 0, fps, 0.3, 0.8, icDis);
  // usta
  const ustaGir = araq(frame, 0, fps, 0.15, 0.9, Easing.out(Easing.back(1.3)));
  const yol = [
    { x: 560, y: 520 },
    { x: 580, y: 356 },
    { x: 600, y: 200 },
    { x: 660, y: 140 },
  ];
  const coz = araq(frame, S(2), fps, 0.15, 1.5, icDis);
  const k = coz * (yol.length - 1);
  const ki = Math.min(yol.length - 2, Math.floor(k));
  const ileri = araq(frame, S(3), fps, 0.05, 0.8, icDis);
  let ux = lerp(900, 190, ustaGir);
  let uy = 250 + Math.sin(t * 1.6) * 8;
  if (coz > 0) {
    const px = lerp(yol[ki].x, yol[ki + 1].x, k - ki);
    const py = lerp(yol[ki].y, yol[ki + 1].y, k - ki);
    const q = kp(coz * 4);
    ux = lerp(ux, px - 20, q);
    uy = lerp(uy, py - 10, q);
  }
  if (ileri > 0) {
    ux = lerp(ux, 300, ileri);
    uy = lerp(uy, 200 + Math.sin(t * 1.6) * 6, ileri);
  }
  const comezGir = araq(frame, S(1), fps, 0, 0.6, Easing.out(Easing.back(1.4)));
  const durak = [0, 1, 2].map((i) => (coz > 0 ? kp((coz * 3 - i + 0.3) * 2.5) : 0));
  const sobe1 = Number.isFinite(S(2)) ? S(2) + 1.75 * fps : Infinity;
  const sobe2 = Number.isFinite(S(3)) ? S(3) + 1.45 * fps : Infinity;
  const d1 =
    damgaYay(frame, sobe1, fps) * (1 - araq(frame, S(3), fps, 0, 0.35));
  const d2 = damgaYay(frame, sobe2, fps);
  const sars = sarsinti(frame, sobe1) * 1.2 + sarsinti(frame, sobe2) * 1.2;
  const yeniBulut = araq(frame, S(3), fps, 0.0, 1.0, icDis);
  const camYagmur = araq(frame, S(3), fps, 1.1, 0.5);
  const giden = (t * 6) % 60;
  return (
    <Pencere id="dd-pencere">
      <g
        opacity={Math.min(1, giris * 1.6)}
        transform={`translate(${sars * 6} ${sars * -4})`}
      >
        <g transform={kamTr(kam)}>
          {/* duvar ve zemin */}
          <rect x="-200" y="-200" width="1200" height="640" fill="#F1E4C6" />
          <rect x="-200" y="380" width="1200" height="60" fill="#E6D3AC" />
          <path
            d="M -200 440 L 1000 440 L 1200 900 L -400 900 Z"
            fill="#D7B985"
            stroke={K.cizgi}
            strokeWidth="6"
          />
          {[-120, 40, 200, 360, 520, 680, 840].map((x, i) => (
            <path
              key={i}
              d={`M ${x} 440 L ${400 + (x - 400) * 1.7} 900`}
              stroke="#B99660"
              strokeWidth="4"
            />
          ))}
          {/* pencere: dışarısı */}
          <clipPath id="dd-pencere">
            <rect
              x={PENCERE.x0}
              y={PENCERE.y0}
              width={PENCERE.x1 - PENCERE.x0}
              height={PENCERE.y1 - PENCERE.y0}
            />
          </clipPath>
          <g clipPath="url(#dd-pencere)">
            <rect
              x={PENCERE.x0}
              y={PENCERE.y0}
              width="260"
              height="260"
              fill={interpolateColors(
                yeniBulut,
                [0, 1],
                ["#D4E2E1", "#A9B7B3"],
              )}
            />
            <path
              d="M 430 300 Q 520 250 600 280 Q 660 300 720 270 L 720 340 L 430 340 Z"
              fill="#8FAA88"
            />
            {/* uzaklaşan yağmur bulutu (geçmiş) */}
            <g
              transform={`translate(${650 + giden + yeniBulut * 60} 150)`}
              opacity={1 - yeniBulut * 0.7}
            >
              <YagmurCizgi
                t={t}
                op={0.55}
                x0={-60}
                x1={60}
                y0={10}
                y1={150}
                n={8}
                k={0.7}
              />
              <YagmurBulutu x={0} y={0} s={0.34} koyu={0.85} />
            </g>
            {/* gelen kara bulutlar (gelecek) */}
            {yeniBulut > 0 ? (
              <g
                transform={`translate(${lerp(260, 520, yeniBulut) + Math.sin(t * 0.8) * 5} 120)`}
              >
                <YagmurBulutu x={0} y={0} s={0.42} koyu={1} />
                <YagmurBulutu x={-120} y={40} s={0.34} koyu={0.95} />
              </g>
            ) : null}
            <YagmurCizgi
              t={t}
              op={camYagmur}
              x0={430}
              x1={720}
              y0={60}
              y1={330}
              n={20}
              k={0.9}
            />
          </g>
          <rect
            x={PENCERE.x0}
            y={PENCERE.y0}
            width="260"
            height="260"
            fill="none"
            stroke={K.cizgi}
            strokeWidth="12"
          />
          <Kanat hx={PENCERE.x0} yon={1} acik={acik} />
          <Kanat hx={PENCERE.x1} yon={-1} acik={acik} />
          <rect
            x="420"
            y="330"
            width="300"
            height="20"
            rx="6"
            fill="#C9A66B"
            stroke={K.cizgi}
            strokeWidth="6"
          />
          {/* perdeler */}
          <line
            x1="360"
            x2="780"
            y1="54"
            y2="54"
            stroke={K.cizgi}
            strokeWidth="8"
            strokeLinecap="round"
          />
          {[
            { x: 384, yon: -1 },
            { x: 756, yon: 1 },
          ].map((p, i) => {
            const sav = acik * (18 + 16 * Math.sin(t * 2.4 + i * 1.3));
            const x2 = p.x + p.yon * -sav;
            return (
              <path
                key={i}
                d={`M ${p.x - 30} 54 L ${p.x + 30} 54 Q ${p.x + 30 + p.yon * -sav * 0.6} 200 ${x2 + 30} 360 L ${x2 - 30} 372 Q ${p.x - 30 + p.yon * -sav * 0.4} 200 ${p.x - 30} 54 Z`}
                fill="#E2C27A"
                stroke={K.cizgi}
                strokeWidth="6"
                strokeLinejoin="round"
              />
            );
          })}
          {/* su birikintisi + pervazdan damlalar */}
          <ellipse
            cx="560"
            cy="520"
            rx="160"
            ry="36"
            fill="#9DB9C2"
            stroke={K.cizgi}
            strokeWidth="4"
          />
          <path
            d="M 470 510 Q 520 500 570 506"
            stroke="#E6F2F4"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
          {[520, 610].map((x, i) => {
            const f = (t * 1.1 + i * 0.5) % 1;
            return (
              <g key={i} opacity={acik}>
                <ellipse
                  cx={x}
                  cy={352 + f * 160}
                  rx="6"
                  ry="10"
                  fill="#7FA3B0"
                  opacity={f < 0.95 ? 0.9 : 0}
                />
                <ellipse
                  cx={x}
                  cy={520}
                  rx={8 + 50 * f}
                  ry={3 + 10 * f}
                  fill="none"
                  stroke="#E6F2F4"
                  strokeWidth="4"
                  opacity={1 - f}
                />
              </g>
            );
          })}
          {/* olay yeri şeridi */}
          <OlayYeriSeridi x={170} y={590} w={420} aci={-7} ac={seritAc} />
          {/* çömez: yalnız ıslaklığa bakar */}
          {comezGir > 0 ? (
            <g opacity={Math.min(1, comezGir * 1.5) * (1 - kp(coz * 3))}>
              <ellipse
                cx="560"
                cy="520"
                rx="96"
                ry="44"
                fill="none"
                stroke={K.griKoyu}
                strokeWidth="5"
                strokeDasharray="10 10"
                opacity={0.8 * (1 - coz)}
              />
              <Dedektif
                x={lerp(820, 470, comezGir) + Math.sin(t * 2) * 6}
                y={470 + Math.cos(t * 1.7) * 5}
                s={0.64}
                aci={-12}
                soluk={0.7}
                sapka={0}
              />
              <text
                x={lerp(820, 470, comezGir) + 96}
                y={420}
                textAnchor="middle"
                fontFamily={BASLIK_FONT}
                fontWeight={900}
                fontSize="56"
                fill={K.griKoyu}
                opacity={1 - coz}
              >
                ?
              </text>
            </g>
          ) : null}
          {/* ustanın çözdüğü yol: SONRA ← AN ← ÖNCE */}
          {coz > 0 ? (
            <path
              d={`M ${yol[0].x} ${yol[0].y} L ${yol[1].x} ${yol[1].y} L ${yol[2].x} ${yol[2].y} L ${yol[3].x} ${yol[3].y}`}
              stroke={K.altin}
              strokeWidth="7"
              strokeDasharray="14 12"
              fill="none"
              strokeLinecap="round"
              pathLength={1}
              style={{ strokeDasharray: `${coz} 1` }}
            />
          ) : null}
          <Hap x={392} y={468} metin="SONRA" q={durak[0] * (1 - ileri)} s={0.82} />
          <Hap x={770} y={392} metin="AN" q={durak[1] * (1 - ileri)} s={0.82} />
          <Hap x={760} y={92} metin="ÖNCE" q={durak[2] * (1 - ileri)} s={0.82} />
          {ileri > 0 ? (
            <g opacity={ileri}>
              <path
                d="M 470 130 Q 400 150 360 200"
                stroke={K.altin}
                strokeWidth="7"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="14 12"
              />
              <path
                d="M 352 178 L 358 204 L 384 196"
                stroke={K.altin}
                strokeWidth="7"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ) : null}
          <Halka x={240} y={170} q={halkaQ(frame, sobe1, fps)} />
          <Halka x={250} y={420} q={halkaQ(frame, sobe2, fps)} />
          <Dedektif x={ux} y={uy} s={0.62} aci={-22 + Math.sin(t * 1.3) * 4} />
          <SobeDamga x={230} y={150} s={0.95} q={d1} aci={-10} />
          <SobeDamga x={250} y={420} s={0.95} q={d2} aci={8} />
        </g>
      </g>
    </Pencere>
  );
};

/* ───────────── 4. sahne: HALKALAR (âlim) ───────────── */

const HALKA_X = [80, 240, 400, 560, 720];
const HALKA_TUR: KareTur[] = ["buhar", "once", "an", "sonra", "fidan"];

/**
 * 0 üç kare yuvarlak halkalar olur, altın zincirle bağlanır; iki uçta soru işaretli kesik halkalar
 * (anlatılmayan) · 1 ع ل م madalyonu iner, altın çizgilerle halkalara bağlanır · 2 dedektif uçlara
 * gider, kesik halkaları açar (geçmiş: buhar, gelecek: fidan); madalyonun ölçü çemberi dolar ama tamamlanmaz.
 */
const Halkalar: Cizim = ({ frame, fps, baslar: yazi }) => {
  // yazıda 2 adım; çizimde 3 durum: zincir → (+1 sn) kök madalyonu → 2. adımda uçlar açılır
  const b0 = an(yazi, 0);
  const baslar = yazi.length >= 1 ? [b0, b0 + 1.0 * fps, ...yazi.slice(1)] : yazi;
  const t = frame / fps;
  const S = (i: number) => an(baslar, i);
  const giris = S(0) < 0 ? 1 : 1;
  const kok = yay(
    frame,
    Number.isFinite(S(1)) ? S(1) + 0.1 * fps : Infinity,
    fps,
    12,
  );
  const asagi = araq(frame, S(1), fps, 0, 0.7, icDis);
  const cy = lerp(330, 450, asagi);
  const sol = araq(frame, S(2), fps, 0.6, 0.5, icDis);
  const sag = araq(frame, S(2), fps, 1.7, 0.5, icDis);
  const lensGir = araq(frame, S(2), fps, 0, 0.5);
  const lensYol = araq(frame, S(2), fps, 0.1, 0.6, icDis);
  const lensYol2 = araq(frame, S(2), fps, 1.15, 0.7, icDis);
  const lx =
    lensYol2 > 0
      ? lerp(HALKA_X[0], HALKA_X[4], lensYol2)
      : lerp(HALKA_X[2], HALKA_X[0], lensYol);
  const olcu = 0.38 + 0.16 * sol + 0.16 * sag;
  const olcuCiz = araq(frame, S(1), fps, 0.5, 0.8) * olcu;
  return (
    <Pencere id="hk-pencere">
      <g opacity={giris}>
        {/* kökten halkalara altın çizgiler */}
        {kok > 0
          ? [1, 2, 3].map((i) => {
              const q = kp(kok * 1.3 - (i - 1) * 0.15);
              return (
                <line
                  key={i}
                  x1={400}
                  y1={190}
                  x2={lerp(400, HALKA_X[i], q)}
                  y2={lerp(190, cy - 70, q)}
                  stroke={K.altin}
                  strokeWidth="5"
                  strokeDasharray="10 10"
                  opacity={0.85}
                />
              );
            })
          : null}
        {/* zincir */}
        {HALKA_X.slice(0, 4).map((x, i) => {
          const q = araq(frame, 0, fps, 0.35 + i * 0.12, 0.4);
          const mx = (x + HALKA_X[i + 1]) / 2;
          const y = cy + Math.sin(t * 1.4 + i) * 4;
          const ucta = i === 0 || i === 3;
          const gorun = ucta ? (i === 0 ? sol : sag) : 1;
          return (
            <g key={i} opacity={q * (ucta ? 0.45 + 0.55 * gorun : 1)}>
              <ellipse
                cx={mx - 16}
                cy={y}
                rx={34}
                ry={17}
                fill="none"
                stroke={ucta && gorun < 1 ? K.gri : K.altin}
                strokeWidth="10"
                strokeDasharray={ucta && gorun < 1 ? "8 8" : undefined}
              />
              <ellipse
                cx={mx + 16}
                cy={y}
                rx={10}
                ry={20}
                fill="none"
                stroke={ucta && gorun < 1 ? K.gri : K.altin}
                strokeWidth="10"
              />
            </g>
          );
        })}
        {HALKA_X.map((x, i) => {
          const ucta = i === 0 || i === 4;
          const ac = ucta ? (i === 0 ? sol : sag) : 1;
          const q = yay(
            frame,
            Math.round((0.1 + Math.abs(i - 2) * 0.16) * fps),
            fps,
            12,
          );
          const y = cy + Math.sin(t * 1.4 + i) * 6;
          const r = 72;
          return (
            <g
              key={i}
              transform={`translate(${x} ${y}) scale(${q * (ucta ? 0.88 + 0.12 * ac : 1)})`}
            >
              <clipPath id={`hk-m-${i}`}>
                <circle r={r} />
              </clipPath>
              <circle
                r={r + 8}
                fill="#FFF9EA"
                filter="drop-shadow(0 10px 14px rgba(60,45,15,0.22))"
              />
              <g clipPath={`url(#hk-m-${i})`} opacity={ucta ? ac : 1}>
                <g transform="scale(0.34)">
                  <KareIcerik tur={HALKA_TUR[i]} t={t} q={1} />
                </g>
              </g>
              {ucta && ac < 1 ? (
                <g opacity={1 - ac}>
                  <circle r={r} fill="#22392F" opacity={0.86} />
                  <text
                    y="24"
                    textAnchor="middle"
                    fontFamily={BASLIK_FONT}
                    fontWeight={900}
                    fontSize="72"
                    fill={K.altin}
                    opacity={0.8}
                  >
                    ?
                  </text>
                </g>
              ) : null}
              <circle
                r={r}
                fill="none"
                stroke={ucta && ac < 1 ? K.griKoyu : K.altin}
                strokeWidth="8"
                strokeDasharray={ucta && ac < 1 ? "12 10" : undefined}
              />
              <Halka
                x={0}
                y={0}
                q={ucta ? (ac > 0 && ac < 1 ? ac : 0) : 0}
                r={40}
              />
            </g>
          );
        })}
        {["ÖNCE", "AN", "SONRA"].map((m, i) => (
          <Hap
            key={m}
            x={HALKA_X[i + 1]}
            y={cy + 112}
            metin={m}
            s={0.62}
            q={araq(frame, 0, fps, 0.5 + i * 0.12, 0.4)}
          />
        ))}
        {/* kök madalyonu + ölçü çemberi */}
        {kok > 0 ? (
          <g
            transform={`translate(400 ${lerp(60, 170, kok)}) scale(${0.85 + 0.15 * kok})`}
            opacity={Math.min(1, kok * 1.5)}
          >
            <circle r="132" fill="none" stroke={K.kagitKoyu} strokeWidth="12" />
            <circle
              r="132"
              fill="none"
              stroke={K.altin}
              strokeWidth="12"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={`${olcuCiz} 1`}
              transform="rotate(-90)"
            />
            <circle
              r="104"
              fill="#1F4A3E"
              stroke={K.altin}
              strokeWidth="8"
              filter="drop-shadow(0 14px 18px rgba(30,40,30,0.3))"
            />
            <circle
              r="86"
              fill="none"
              stroke={K.altin}
              strokeWidth="2"
              strokeDasharray="4 7"
            />
            <text
              y="26"
              textAnchor="middle"
              fontFamily={ARAPCA_FONT}
              fontSize="74"
              fill="#FAF4E4"
              direction="rtl"
            >
              ع ل م
            </text>
          </g>
        ) : null}
        {lensGir > 0 ? (
          <g opacity={lensGir}>
            <Dedektif
              x={lx + 26}
              y={cy - 6 + Math.sin(t * 2) * 5}
              s={0.5}
              aci={-20}
            />
          </g>
        ) : null}
      </g>
    </Pencere>
  );
};

/* ───────────── 5. sahne + sonuç: FİLM ŞERİDİ (el-Alîm) ───────────── */

const FILM: KareTur[] = [
  "deniz",
  "buhar",
  "once",
  "an",
  "sonra",
  "fidan",
  "agac",
];
const FW = 200;

/**
 * 0 uzun bir film şeridi; yalnız ortadaki üç kare (ÖNCE · AN · SONRA) aydınlık, öncesi ve sonrası
 * karanlık · 1 ışık bütün şeridi AYNI ANDA aydınlatır, kamera geri çekilir: geçmiş, an ve gelecek birlikte ·
 * (sonuç) 2 aydınlık şerit nefes alır, köşede küçük büyüteç tek kareye bakar · 3 büyüteç ortaya gelir,
 * camında "?" – "yorumlara yaz".
 */
const FilmSeridi: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const S = (i: number) => an(baslar, i);
  const giris = S(0) < 0 ? 1 : yay(frame, 0, fps, 16);
  const kam = kamera(
    frame,
    fps,
    baslar,
    [
      { x: 0, y: 0, s: 1.18 },
      { x: 0, y: -10, s: 0.56 },
      { x: 0, y: 40, s: 0.6 },
      { x: 0, y: 150, s: 0.6 },
    ],
    0.9,
    [0, 0.15],
  );
  const isik = Number.isFinite(S(1))
    ? frame < S(1) + 0.15 * fps
      ? 0
      : spring({
          frame: frame - S(1) - 0.15 * fps,
          fps,
          config: { damping: 16, mass: 0.9 },
        })
    : 0;
  const parlama = Number.isFinite(S(1))
    ? interpolate(
        frame,
        [S(1) + 0.1 * fps, S(1) + 0.3 * fps, S(1) + 1.1 * fps],
        [0, 1, 0],
        klamp,
      )
    : 0;
  const kay =
    Math.sin(t * 0.5) * 18 + (S(2) < frame ? Math.sin(t * 0.35) * 20 : 0);
  const lensGir = yay(frame, S(2), fps, 14);
  const davet = yay(frame, S(3), fps, 12);
  const n = FILM.length;
  return (
    <Pencere id="fs-pencere">
      <g opacity={Math.min(1, giris * 1.6)}>
        {isik > 0 ? (
          <g opacity={Math.min(1, isik)}>
            {[0, 1, 2].map((k) => {
              const f = (t * 0.35 + k / 3) % 1;
              return <ellipse key={k} cx="400" cy="300" rx={420 + 260 * f} ry={150 + 160 * f} fill="none" stroke={K.altin} strokeWidth={6 * (1 - f)} opacity={0.55 * (1 - f)} />;
            })}
            <ellipse cx="400" cy="300" rx="430" ry="150" fill="rgba(240,199,96,0.2)" />
          </g>
        ) : null}
        <g transform={kamTr(kam)}>
          <g transform={`translate(${kay} 0)`}>
            {/* şerit gövdesi (uçlara doğru solar) */}
            <defs>
              <linearGradient id="fs-solma" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#1F2E28" stopOpacity="0" />
                <stop offset="0.12" stopColor="#1F2E28" stopOpacity="1" />
                <stop offset="0.88" stopColor="#1F2E28" stopOpacity="1" />
                <stop offset="1" stopColor="#1F2E28" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect
              x={-FW * 5}
              y={-118}
              width={FW * 10}
              height={236}
              fill="url(#fs-solma)"
            />
            {Array.from(
              { length: 30 },
              (_, i) => -FW * 5 + 20 + i * (FW / 3),
            ).map((x, i) => (
              <g key={i} opacity={Math.min(1, 1.4 - Math.abs(x) / (FW * 4.2))}>
                <rect
                  x={x}
                  y={-106}
                  width="30"
                  height="18"
                  rx="5"
                  fill="#F5ECD6"
                />
                <rect
                  x={x}
                  y={88}
                  width="30"
                  height="18"
                  rx="5"
                  fill="#F5ECD6"
                />
              </g>
            ))}
            {FILM.map((tur, i) => {
              const x = (i - (n - 1) / 2) * FW;
              const orta = i >= 2 && i <= 4;
              const karanlik = orta ? 0 : 1 - Math.min(1, isik);
              return (
                <HikayeKaresi
                  key={i}
                  id={`fs-kare-${i}`}
                  x={x}
                  y={0}
                  tur={tur}
                  t={t}
                  q={1}
                  w={176}
                  h={150}
                  rx={10}
                  cerceve={5}
                  karanlik={karanlik}
                />
              );
            })}
            {/* bizim gördüğümüz: üç kare çerçevesi */}
            <rect
              x={-FW * 1.5 + 4}
              y={-96}
              width={FW * 3 - 8}
              height={192}
              rx="16"
              fill="none"
              stroke={K.altin}
              strokeWidth={8}
              opacity={1 - Math.min(1, isik)}
            />
            {isik > 0 ? (
              <rect
                x={-FW * 3.5 - 6}
                y={-128}
                width={FW * 7 + 12}
                height={256}
                rx="24"
                fill="none"
                stroke={K.altin}
                strokeWidth={14}
                opacity={Math.min(1, isik) * (0.75 + 0.25 * Math.sin(t * 2))}
              />
            ) : null}
            {["ÖNCE", "AN", "SONRA"].map((m, i) => (
              <Hap
                key={m}
                x={(i - 1) * FW}
                y={150}
                metin={m}
                s={1.0}
                q={1 - Math.min(1, isik)}
              />
            ))}
          </g>
          {parlama > 0 ? (
            <rect
              x={-FW * 5}
              y={-400}
              width={FW * 10}
              height={800}
              fill="#FFF6D8"
              opacity={parlama * 0.55}
            />
          ) : null}
          {lensGir > 0 ? (
            <g
              transform={`translate(${lerp(-360, 0, davet)} ${lerp(290, 360, davet)}) scale(${lerp(1, 1.5, davet)})`}
              opacity={Math.min(1, lensGir * 1.5)}
            >
              <Dedektif x={0} y={Math.sin(t * 2) * 8} s={0.9} aci={-18} />
              {davet > 0 ? (
                <text
                  x={-4}
                  y={22 + Math.sin(t * 2) * 8}
                  textAnchor="middle"
                  fontFamily={BASLIK_FONT}
                  fontWeight={900}
                  fontSize={84}
                  fill={K.altin}
                  opacity={davet}
                  transform={`rotate(${Math.sin(t * 3) * 5})`}
                >
                  ?
                </text>
              ) : null}
            </g>
          ) : null}
          {davet > 0 ? (
            <Hap x={0} y={520} metin="yorumlara yaz" s={1.5} q={davet} koyu />
          ) : null}
        </g>
        {/* ekran ölçeğinde: geçmiş · şimdi · gelecek */}
        {isik > 0 ? (
          <g opacity={Math.min(1, isik) * (1 - davet)}>
            <Hap x={150} y={430} metin="geçmiş" q={kp(isik * 1.2 - 0.1)} s={0.9} />
            <Hap x={400} y={430} metin="şimdi" q={kp(isik * 1.2 - 0.2)} s={0.9} koyu />
            <Hap x={650} y={430} metin="gelecek" q={kp(isik * 1.2 - 0.3)} s={0.9} />
          </g>
        ) : null}
      </g>
    </Pencere>
  );
};

export const HIKAYE_CIZIMLERI = {
  "yagmur-hikayesi": YagmurHikayesi,
  dedektif: Dedektif2,
  halkalar: Halkalar,
  "film-seridi": FilmSeridi,
} as const;
