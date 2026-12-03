/**
 * Sahneye özel illüstrasyonlar (`cizim` sahne türü). Her biri 800×640 SVG alanına çizer
 * ve sahnenin adımlarına (`baslar`) göre durum değiştirir: yeni adımda yeni öğe gelir,
 * eskisi soluklaşır. Yeni çizim eklemek: bu dosyaya bileşen + CIZIMLER kaydı + sema.ts listesi.
 */
import React from "react";
import { Easing, interpolate, spring } from "remotion";
import { BASLIK_FONT } from "../../fontlar";
import type { CizimAdi } from "../../sema";
import {
  Bildirim,
  Blok,
  Buyutec,
  Bulut,
  Etiket,
  IsaretRozeti,
  K,
  KagitUcak,
  Kalkan,
  Kalp,
  KonusmaBalonu,
  KumSaati,
  Muhur,
  Parsomen,
  SonraNotu,
  Terazi,
  Zarf,
} from "./kit";

export type CizimProps = {
  frame: number;
  fps: number;
  baslar: number[];
  adim: number;
};
type Cizim = React.FC<CizimProps>;

const klamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const yumusak = Easing.bezier(0.16, 1, 0.3, 1);
const ilerle = (frame: number, bas: number, sure: number) =>
  interpolate(frame, [bas, bas + sure], [0, 1], { ...klamp, easing: yumusak });
const yay = (
  frame: number,
  bas: number,
  fps: number,
  damping = 13,
  mass = 0.8,
) =>
  frame < bas
    ? 0
    : spring({ frame: frame - bas, fps, config: { damping, mass } });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** i. adım geçildiyse 0→1 soluklaşma. */
const solukAdim = (frame: number, baslar: number[], i: number) =>
  i + 1 < baslar.length
    ? interpolate(frame, [baslar[i + 1], baslar[i + 1] + 12], [0, 1], klamp)
    : 0;

/** Mühür basılınca yayılan halka + küçük sarsıntı değeri. */
const darbe = (frame: number, bas: number, fps: number) => {
  const yerel = frame - bas;
  if (yerel < 0) return { halka: 0, sars: 0 };
  const halka = interpolate(yerel, [3, 3 + 0.7 * fps], [0, 1], klamp);
  const sars = interpolate(yerel, [3, 6, 9, 13], [0, 1, -0.6, 0], klamp);
  return { halka, sars };
};
const Halka: React.FC<{ x: number; y: number; q: number }> = ({ x, y, q }) =>
  q > 0 && q < 1 ? (
    <circle
      cx={x}
      cy={y}
      r={60 + 110 * q}
      fill="none"
      stroke={K.altin}
      strokeWidth={10 * (1 - q)}
      opacity={0.6 * (1 - q)}
    />
  ) : null;

/** KANCA: aynı tomara üç etiket yapışır, sonra ŞART mührü basılır.
 *  İki adım varsa etiketler 2. adımla ("aynı söze üç etiket") gelir; yoksa hemen. */
const EtiketYagmuru: Cizim = ({ frame, fps, baslar }) => {
  const b1 = baslar[1] !== undefined ? baslar[1] / fps : 0;
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 16);
  const etiketler = [
    { m: "Düş", x: 225, y: 175, a: -10, d: b1 + 0.1, fx: -260, fy: -120 },
    { m: "Uydurma", x: 585, y: 255, a: 8, d: b1 + 0.45, fx: 1060, fy: 120 },
    { m: "Şair", x: 240, y: 440, a: -5, d: b1 + 0.8, fx: -260, fy: 720 },
  ];
  const muhurBas = Math.round((b1 + 1.4) * fps);
  const muhur = yay(frame, muhurBas, fps, 9, 0.7);
  const d = darbe(frame, muhurBas, fps);
  return (
    <g transform={`translate(${d.sars * 6} ${d.sars * -4})`}>
      <g
        opacity={Math.min(1, giris * 1.5)}
        transform={`translate(0 ${(1 - giris) * 30})`}
      >
        <Parsomen
          x={400}
          y={330}
          s={0.95}
          t={t}
          parlak={0.4 + 0.4 * d.halka * (1 - d.halka) * 4}
          ac={ilerle(frame, 0, 0.55 * fps)}
          yaz={ilerle(frame, 0.2 * fps, 0.9 * fps)}
        />
      </g>
      {etiketler.map((e, i) => {
        const q = yay(frame, Math.round(e.d * fps), fps, 12, 0.7);
        if (q <= 0) return null;
        return (
          <Etiket
            key={i}
            x={lerp(e.fx, e.x, q)}
            y={lerp(e.fy, e.y, q) + Math.sin(t * 1.4 + i) * 3}
            aci={e.a + (1 - q) * 20 + Math.sin(t * 1.1 + i * 2) * 1.5}
            s={1.25 - 0.25 * q}
            metin={e.m}
            boyut={36}
          />
        );
      })}
      <Halka x={565} y={470} q={d.halka} />
      {muhur > 0 ? (
        <Muhur
          x={565}
          y={470}
          s={1.8 - 0.8 * muhur}
          aci={-14 + (1 - muhur) * 10}
        />
      ) : null}
    </g>
  );
};

/** Bir fikir (kapalı zarf) ve büyüteç: yaklaşır, ama 2. adımda zarf açılmadan geri çekilir. */
const BuyutecGeri: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 16);
  const gel = yay(frame, Math.round(0.4 * fps), fps, 15, 1);
  const git = baslar[1] !== undefined ? ilerle(frame, baslar[1], 1.0 * fps) : 0;
  const bx = lerp(lerp(880, 540, gel), 690, git);
  const by =
    lerp(lerp(140, 250, gel), 470, git) + Math.sin(t * 1.6) * 6 * (1 - git);
  return (
    <g>
      <g
        opacity={Math.min(1, giris * 1.5)}
        transform={`translate(0 ${(1 - giris) * 40})`}
      >
        <Zarf
          x={330}
          y={330 + Math.sin(t * 1.3) * 6}
          s={1.15}
          aci={Math.sin(t * 0.9) * 2.5}
          parlak={(0.45 + 0.15 * Math.sin(t * 2.2)) * (1 - git)}
          soluk={git * 0.6}
        />
      </g>
      <g opacity={1 - git * 0.45}>
        <Buyutec x={bx} y={by} s={0.95} aci={lerp(-35, 28, git)} soluk={git} />
      </g>
    </g>
  );
};

/** AÇIKLAMA: tomar sabit; her adımda yeni etiket yapışır, eskisi griye döner;
 *  4. adımda tomar parlar ("söz aynı"), 5. adımda ŞART mührü basılır. */
const EtiketPanosu: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 16);
  const etiketler = [
    { m: "Düş", x: 250, y: 160, a: -8 },
    { m: "Uydurma", x: 560, y: 300, a: 6 },
    { m: "Şair", x: 260, y: 470, a: -5 },
  ];
  const parla =
    baslar[3] !== undefined ? ilerle(frame, baslar[3], 0.8 * fps) : 0;
  const muhurBas =
    baslar[4] !== undefined ? baslar[4] + Math.round(0.5 * fps) : Infinity;
  const muhur = Number.isFinite(muhurBas)
    ? yay(frame, muhurBas, fps, 9, 0.7)
    : 0;
  const d = Number.isFinite(muhurBas)
    ? darbe(frame, muhurBas, fps)
    : { halka: 0, sars: 0 };
  return (
    <g transform={`translate(${d.sars * 6} ${d.sars * -4})`}>
      <g opacity={Math.min(1, giris * 1.5)}>
        <Parsomen
          x={400}
          y={322}
          s={1.05}
          t={t}
          parlak={0.25 + 0.6 * parla * (0.85 + 0.15 * Math.sin(t * 2))}
          ac={ilerle(frame, 0, 0.6 * fps)}
          yaz={ilerle(frame, 0.25 * fps, 0.9 * fps)}
        />
      </g>
      {etiketler.map((e, i) => {
        const bas = baslar[i];
        if (bas === undefined || frame < bas) return null;
        const q = yay(frame, bas, fps, 12, 0.7);
        const soluk = Math.max(solukAdim(frame, baslar, i), i < 3 ? 0 : 0);
        return (
          <g key={i} opacity={Math.min(1, q * 2) * (1 - 0.35 * soluk)}>
            <Etiket
              x={e.x + soluk * (i % 2 ? 26 : -26)}
              y={e.y - (1 - q) * 110 + soluk * 16}
              aci={
                e.a +
                (1 - q) * 14 +
                Math.sin(t * 1.2 + i) * 1.2 +
                soluk * (i % 2 ? 7 : -7)
              }
              s={(1.3 - 0.3 * q) * (1 - 0.08 * soluk)}
              metin={e.m}
              boyut={46}
              soluk={soluk}
            />
          </g>
        );
      })}
      <Halka x={560} y={470} q={d.halka} />
      {muhur > 0 ? (
        <Muhur
          x={560}
          y={470}
          s={1.7 - 0.7 * muhur}
          aci={-12 + (1 - muhur) * 10}
        />
      ) : null}
    </g>
  );
};

/** "Peki neden?" → düşünce bulutu ve önüne gelen kalkan; açıklamalar (oklar) kalkandan seker. */
const KalkanDusunce: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const soruGir = yay(frame, 0, fps, 14);
  const b1 = baslar[1] ?? Infinity;
  const soruGit = Number.isFinite(b1) ? ilerle(frame, b1 - 6, 0.5 * fps) : 0;
  const bulut = Number.isFinite(b1) ? yay(frame, b1, fps, 15) : 0;
  const kalkan = Number.isFinite(b1)
    ? yay(frame, b1 + Math.round(0.7 * fps), fps, 12, 0.9)
    : 0;
  const okBas = Number.isFinite(b1) ? b1 + Math.round(1.4 * fps) : Infinity;
  return (
    <g>
      {soruGit < 1 ? (
        <text
          x="400"
          y={400 + Math.sin(t * 1.3) * 8 + (1 - soruGir) * 40}
          textAnchor="middle"
          fontFamily={BASLIK_FONT}
          fontWeight={900}
          fontSize="360"
          fill={K.altin}
          opacity={Math.min(1, soruGir * 1.4) * (1 - soruGit)}
          filter="drop-shadow(0 16px 20px rgba(120,80,10,0.22))"
        >
          ?
        </text>
      ) : null}
      {bulut > 0 ? (
        <g opacity={Math.min(1, bulut * 1.4)}>
          <Bulut x={400} y={230 + (1 - bulut) * 30} s={1.05}>
            {[0, 1, 2].map((i) => (
              <line
                key={i}
                x1={-90}
                x2={i === 2 ? 30 : 90}
                y1={-56 + i * 36}
                y2={-56 + i * 36}
                stroke={K.altin}
                strokeWidth="10"
                strokeLinecap="round"
                opacity={0.75}
              />
            ))}
          </Bulut>
        </g>
      ) : null}
      {kalkan > 0 ? (
        <Kalkan x={400} y={lerp(700, 440, kalkan)} s={0.95} />
      ) : null}
      {frame >= okBas
        ? [0, 1, 2].map((i) => {
            const periyot = 1.5 * fps;
            const yerel = (frame - okBas - i * 0.5 * fps) % periyot;
            if (frame - okBas < i * 0.5 * fps) return null;
            const p = yerel / periyot;
            const vur = 0.45;
            const y = 360 + i * 70;
            const x =
              p < vur
                ? lerp(860, 520, p / vur)
                : lerp(520, 640, (p - vur) / (1 - vur));
            const yy = p < vur ? y : y - 60 * ((p - vur) / (1 - vur));
            const op = p < vur ? Math.min(1, p * 6) : 1 - (p - vur) / (1 - vur);
            const aci = p < vur ? 180 : 180 + 40;
            return (
              <g
                key={i}
                transform={`translate(${x} ${yy}) rotate(${aci})`}
                opacity={op}
              >
                <line
                  x1="0"
                  y1="0"
                  x2="-70"
                  y2="0"
                  stroke={K.altin}
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d="M 0 0 L -18 -12 M 0 0 L -18 12"
                  stroke={K.altin}
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </g>
            );
          })
        : null}
    </g>
  );
};

/** AYRIM: solda soru (büyüteç ✓), sağda şart üstüne şart (bloklar ✗);
 *  3. adımda ikisi çekilir, terazi kalır: delil mi, şart mı? */
const Ayrim: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const sol = yay(frame, baslar[0] ?? 0, fps, 15);
  const b1 = baslar[1] ?? Infinity;
  const b2 = baslar[2] ?? Infinity;
  const panelGit = Number.isFinite(b2) ? ilerle(frame, b2 - 6, 0.55 * fps) : 0;
  const terazi = Number.isFinite(b2) ? yay(frame, b2 + 6, fps, 16) : 0;
  const solSoluk = Number.isFinite(b1)
    ? ilerle(frame, b1, 0.6 * fps) * 0.35
    : 0;
  return (
    <g>
      {panelGit < 1 ? (
        <g opacity={1 - panelGit}>
          {/* sol panel */}
          <g
            opacity={Math.min(1, sol * 1.4) * (1 - solSoluk)}
            transform={`translate(0 ${(1 - sol) * 30})`}
          >
            <Parsomen x={195} y={320} s={0.78} t={t} parlak={0.45} />
            <Buyutec
              x={255 + Math.sin(t * 1.4) * 14}
              y={290 + Math.cos(t * 1.2) * 10}
              s={0.8}
              aci={Math.sin(t * 0.8) * 8}
            />
            <IsaretRozeti
              x={330}
              y={110}
              s={1.05}
              ciz={ilerle(frame, (baslar[0] ?? 0) + 12, 0.5 * fps)}
            />
            <text
              x="200"
              y="580"
              textAnchor="middle"
              fontFamily={BASLIK_FONT}
              fontWeight={800}
              fontSize="38"
              fill={K.altin}
            >
              Soru sormak
            </text>
          </g>
          <line
            x1="400"
            y1="80"
            x2="400"
            y2={80 + 470 * sol}
            stroke={K.cizgi}
            strokeOpacity="0.18"
            strokeWidth="4"
            strokeDasharray="10 12"
          />
          {/* sağ panel */}
          {[0, 1, 2, 3].map((i) => {
            if (!Number.isFinite(b1)) return null;
            const q = yay(
              frame,
              b1 + Math.round((0.25 + i * 0.32) * fps),
              fps,
              13,
              0.7,
            );
            if (q <= 0) return null;
            return (
              <g
                key={i}
                opacity={Math.min(1, q * 2)}
                transform={`translate(0 ${(1 - q) * -200}) rotate(${(i % 2 ? 3 : -3) * q + Math.sin(t * 1.5 + i) * 1.2 * q} 600 ${480 - i * 82})`}
              >
                <g
                  transform={`translate(600 ${480 - i * 82}) scale(1.25) translate(-600 ${-(480 - i * 82)})`}
                >
                  <Blok
                    x={600 + (i % 2 ? 8 : -8)}
                    y={480 - i * 82}
                    metin="şart"
                    soluk={0.6}
                  />
                </g>
              </g>
            );
          })}
          {Number.isFinite(b1) ? (
            <g opacity={ilerle(frame, b1 + 1.6 * fps, 0.4 * fps)}>
              <IsaretRozeti
                x={720}
                y={110}
                s={1.05}
                tik={false}
                ciz={ilerle(frame, b1 + 1.6 * fps, 0.5 * fps)}
              />
              <text
                x="600"
                y="580"
                textAnchor="middle"
                fontFamily={BASLIK_FONT}
                fontWeight={800}
                fontSize="38"
                fill={K.griKoyu}
              >
                Şart üstüne şart
              </text>
            </g>
          ) : null}
        </g>
      ) : null}
      {terazi > 0 ? (
        <g
          opacity={Math.min(1, terazi * 1.5)}
          transform={`translate(0 ${(1 - terazi) * 40})`}
        >
          <Terazi
            x={400}
            y={190}
            s={0.95}
            egim={Math.sin(t * 0.9) * 7}
            sol={<Buyutec x={0} y={-10} s={0.38} />}
            sag={<Muhur x={0} y={0} s={0.5} aci={0} metin="BAHANE" />}
          />
          <text
            x={400 - 225}
            y="470"
            textAnchor="middle"
            fontFamily={BASLIK_FONT}
            fontWeight={800}
            fontSize="32"
            fill={K.altin}
          >
            delil
          </text>
          <text
            x={400 + 225}
            y="470"
            textAnchor="middle"
            fontFamily={BASLIK_FONT}
            fontWeight={800}
            fontSize="32"
            fill={K.griKoyu}
          >
            bahane
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** PAYLAŞ: kâğıt uçak noktalı bir iz bırakarak süzülür. */
const KagitUcakCizim: Cizim = ({ frame, fps }) => {
  const t = frame / fps;
  const p = interpolate(frame, [4, 4 + 1.8 * fps], [0, 1], {
    ...klamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const P0 = [110, 520];
  const P1 = [250, 110];
  const P2 = [640, 250];
  const nokta = (u: number) => [
    (1 - u) ** 2 * P0[0] + 2 * (1 - u) * u * P1[0] + u ** 2 * P2[0],
    (1 - u) ** 2 * P0[1] + 2 * (1 - u) * u * P1[1] + u ** 2 * P2[1],
  ];
  const [x, y] = nokta(p);
  const [x2, y2] = nokta(Math.min(1, p + 0.01));
  const aci = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI + 18;
  const izler = Array.from({ length: 34 }, (_, i) => i / 34).filter(
    (u) => u < p - 0.04,
  );
  const bob = p >= 1 ? Math.sin(t * 1.6) * 8 : 0;
  return (
    <g>
      {izler.map((u, i) => {
        const [ix, iy] = nokta(u);
        return (
          <circle
            key={i}
            cx={ix}
            cy={iy}
            r="5"
            fill={K.altin}
            opacity={0.35 + 0.5 * u}
          />
        );
      })}
      <KagitUcak
        x={x}
        y={y + bob}
        s={1.05}
        aci={p >= 1 ? 4 + Math.sin(t * 1.3) * 3 : aci - 18}
      />
    </g>
  );
};

/** i. adımın başlangıcı (yoksa sonsuz → hiç gelmez). */
const an = (baslar: number[], i: number) =>
  baslar[i] !== undefined ? baslar[i] : Infinity;
const gel = (
  frame: number,
  baslar: number[],
  i: number,
  fps: number,
  damping = 13,
) => {
  const b = an(baslar, i);
  return Number.isFinite(b) ? yay(frame, b, fps, damping) : 0;
};
const gecis = (
  frame: number,
  baslar: number[],
  i: number,
  fps: number,
  sn = 0.8,
) => {
  const b = an(baslar, i);
  return Number.isFinite(b) ? ilerle(frame, b, sn * fps) : 0;
};

/** ÖZET (1. âyet): kum saati akar → "SONRA" notu yapışır; kum yine akmaya devam eder. */
const KumSaatiSonra: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 16);
  const notBas = Number.isFinite(an(baslar, 1))
    ? an(baslar, 1) + Math.round(0.25 * fps)
    : Infinity;
  const not = Number.isFinite(notBas) ? yay(frame, notBas, fps, 10, 0.7) : 0;
  const d = Number.isFinite(notBas)
    ? darbe(frame, notBas, fps)
    : { halka: 0, sars: 0 };
  return (
    <g transform={`translate(${d.sars * 6} ${d.sars * -4})`}>
      <g
        opacity={Math.min(1, giris * 1.5)}
        transform={`translate(0 ${(1 - giris) * 40})`}
      >
        <KumSaati
          x={350}
          y={310 + Math.sin(t * 1.2) * 5}
          s={1.75}
          aci={Math.sin(t * 0.8) * 3}
          t={t}
          akis={0.25 + 0.05 * t}
        />
      </g>
      <Halka x={570} y={450} q={d.halka} />
      {not > 0 ? (
        <SonraNotu
          x={570}
          y={450}
          s={1.25 * (1.5 - 0.5 * not)}
          aci={-10 + (1 - not) * 14}
        />
      ) : null}
    </g>
  );
};

/**
 * 2. VİDEO – kulak burada, kalp başka yerde. Durumlar:
 * 0 tomar + ses dalgaları kalbe ulaşır · 1 bildirimler araya girer, kalp uzaklaşır ·
 * 2 gülüş balonları · 3 "SONRA" notu tomara yapışır · 4 dalgalar söner (söz ulaşmaz) ·
 * 5 araya girenler çekilir, dalga yeniden kalbe varır (davet).
 */
const TomarBildirim: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 16);
  const engel = gel(frame, baslar, 1, fps, 14);
  const alay = gecis(frame, baslar, 2, fps, 0.6);
  const notBas = Number.isFinite(an(baslar, 3))
    ? an(baslar, 3) + Math.round(0.35 * fps)
    : Infinity;
  const not = Number.isFinite(notBas) ? yay(frame, notBas, fps, 10, 0.7) : 0;
  const d = Number.isFinite(notBas)
    ? darbe(frame, notBas, fps)
    : { halka: 0, sars: 0 };
  const son = gecis(frame, baslar, 4, fps, 0.9);
  const acil = gecis(frame, baslar, 5, fps, 1.1);
  // Ses dalgaları: tomardan kalbe doğru; engel varken ortada kesilir.
  const sinir = lerp(600, 360, Math.max(engel, 0) * (1 - acil));
  const dalgaGuc = 1 - son + acil;
  const kalpUzak = engel * (1 - acil);
  const kalpX = 640 + 40 * kalpUzak;
  const kalpY = 300 + 30 * kalpUzak + Math.sin(t * 1.3) * 6;
  const yakin = Array.from(
    { length: 3 },
    (_, k) => ((((t - k * 0.45) / 1.35) % 1) + 1) % 1,
  ).some((p) => lerp(330, 600, p) > 560);
  const bildirimler = [
    { x: 455, y: 150, ikon: "zil" as const, a: -6, d: 0 },
    { x: 470, y: 300, ikon: "oyun" as const, a: 5, d: 0.25 },
    { x: 450, y: 450, ikon: "mesaj" as const, a: -3, d: 0.5 },
  ];
  return (
    <g
      transform={`translate(${d.sars * 6} ${d.sars * -4}) translate(400 320) scale(1.2) translate(-400 -320)`}
    >
      <g
        opacity={Math.min(1, giris * 1.5)}
        transform={`translate(0 ${(1 - giris) * 40})`}
      >
        <Parsomen
          x={190}
          y={300 + Math.sin(t * 1.1) * 5}
          s={0.66}
          t={t}
          parlak={0.5 * (1 - alay * 0.6) + 0.3 * acil}
          ac={ilerle(frame, 0, 0.55 * fps)}
          yaz={ilerle(frame, 0.2 * fps, 0.9 * fps)}
        />
      </g>
      {/* ses dalgaları */}
      {Array.from({ length: 3 }, (_, k) => {
        const p = ((((t - k * 0.45) / 1.35) % 1) + 1) % 1;
        const x = lerp(330, 600, p);
        const kes = x > sinir ? Math.max(0, 1 - (x - sinir) / 26) : 1;
        const op =
          Math.sin(p * Math.PI) * kes * dalgaGuc * Math.min(1, giris * 1.5);
        if (op <= 0.01) return null;
        const r = 40 + 30 * p;
        return (
          <path
            key={k}
            d={`M ${x} ${300 - r} Q ${x + 34} 300 ${x} ${300 + r}`}
            stroke={K.altin}
            strokeWidth="9"
            strokeLinecap="round"
            fill="none"
            opacity={op}
          />
        );
      })}
      <g opacity={Math.min(1, giris * 1.5)}>
        <Kalp
          x={kalpX}
          y={kalpY}
          s={0.95 - 0.2 * kalpUzak}
          soluk={Math.min(1, kalpUzak * 0.55 + son * 0.45) * (1 - acil)}
          parlak={
            (engel > 0.5 ? 0 : yakin ? 0.8 : 0.45) * (1 - son) +
            acil * (0.6 + 0.2 * Math.sin(t * 2))
          }
        />
      </g>
      {/* gülüş balonları (alay) */}
      {[
        { x: 170, y: 82, a: -8, k: "sag" as const },
        { x: 250, y: 540, a: 6, k: "sol" as const },
      ].map((b, i) => {
        const q = Number.isFinite(an(baslar, 2))
          ? yay(frame, an(baslar, 2) + Math.round(i * 0.3 * fps), fps, 11)
          : 0;
        if (q <= 0) return null;
        const cik = acil;
        return (
          <g key={i} opacity={1 - cik}>
            <KonusmaBalonu
              x={b.x - cik * 200}
              y={b.y}
              s={q * (1 + 0.04 * Math.sin(t * 6 + i))}
              aci={b.a + Math.sin(t * 5 + i) * 3}
              kuyruk={b.k}
              w={170}
              h={86}
              metin="ha ha"
              boyut={34}
            />
          </g>
        );
      })}
      {/* bildirimler araya girer */}
      {bildirimler.map((b, i) => {
        const bas = an(baslar, 1);
        const q = Number.isFinite(bas)
          ? yay(frame, bas + Math.round(b.d * fps), fps, 12)
          : 0;
        if (q <= 0) return null;
        const titre =
          Math.sin(t * 22 + i * 2) *
          2 *
          Math.max(0, 1 - ((frame - bas) / fps - b.d) / 0.6);
        return (
          <g key={i} opacity={1 - acil}>
            <Bildirim
              x={lerp(900, b.x, q) + titre + acil * 260}
              y={b.y + Math.sin(t * 1.4 + i) * 4 - acil * 60}
              aci={b.a}
              s={0.9}
              ikon={b.ikon}
            />
          </g>
        );
      })}
      <Halka x={210} y={330} q={d.halka} />
      {not > 0 ? (
        <g opacity={1 - acil * 0.85}>
          <SonraNotu
            x={210 - acil * 40}
            y={330 + acil * 60}
            s={(1.25 - 0.45 * not) * 0.9}
            aci={-12 + (1 - not) * 14 + acil * -10}
          />
        </g>
      ) : null}
    </g>
  );
};

/**
 * 3. VİDEO – gizli fısıltı. Durumlar:
 * 0 tomar parlar, iki balon belirir · 1 balonlar birbirine yaklaşır, fısıltı noktaları ·
 * 2 "Sizin gibi bir insan" etiketi · 3 "Sihir" etiketi · 4 tomar değişmez: halka + etiketler griye ·
 * 5 balonlar yukarı süzülmeye başlar (4. âyete köprü).
 */
const Fisilti: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 16);
  const yaklas = gel(frame, baslar, 1, fps, 15);
  const sabit = gecis(frame, baslar, 4, fps, 0.9);
  const yuksel = gecis(frame, baslar, 5, fps, 2.2);
  const halkaBas = Number.isFinite(an(baslar, 4))
    ? an(baslar, 4) + Math.round(0.2 * fps)
    : Infinity;
  const d = Number.isFinite(halkaBas)
    ? darbe(frame, halkaBas, fps)
    : { halka: 0, sars: 0 };
  const balonlar = [
    { x0: 160, x1: 290, y: 510, a0: -6, a1: 10, k: "sag" as const },
    { x0: 640, x1: 510, y: 510, a0: 6, a1: -10, k: "sol" as const },
  ];
  const etiketler = [
    {
      m: "Sizin gibi bir insan",
      x: 400,
      y: 370,
      a: -4,
      i: 2,
      fx: 300,
      boyut: 40,
    },
    { m: "Sihir", x: 655, y: 150, a: 8, i: 3, fx: 510, boyut: 48 },
  ];
  return (
    <g>
      <g
        opacity={Math.min(1, giris * 1.5)}
        transform={`translate(0 ${(1 - giris) * 40})`}
      >
        <Parsomen
          x={400}
          y={170 + Math.sin(t * 1.1) * 5}
          s={0.85}
          t={t}
          parlak={0.55 + 0.35 * sabit * (0.8 + 0.2 * Math.sin(t * 2))}
          ac={ilerle(frame, 0, 0.55 * fps)}
          yaz={ilerle(frame, 0.2 * fps, 0.9 * fps)}
        />
      </g>
      <Halka x={400} y={170} q={d.halka} />
      {balonlar.map((b, i) => {
        const q = yay(frame, Math.round((0.35 + i * 0.25) * fps), fps, 12);
        if (q <= 0) return null;
        const x = lerp(b.x0, b.x1, yaklas);
        const y = b.y - yuksel * 160 + Math.sin(t * 1.5 + i * 2) * 4;
        return (
          <g key={i} opacity={1 - yuksel * 0.35}>
            <KonusmaBalonu
              x={x}
              y={y}
              s={q * 1.15 * (1 - 0.1 * yaklas) * (1 - 0.25 * yuksel)}
              aci={lerp(b.a0, b.a1, yaklas)}
              kuyruk={b.k}
              w={210}
              h={110}
              noktalar={yaklas > 0.05 ? t * 1.6 + i * 0.5 : null}
              metin={yaklas > 0.05 ? undefined : "?"}
              boyut={46}
              koyu={yaklas}
            />
          </g>
        );
      })}
      {etiketler.map((e, k) => {
        const bas = an(baslar, e.i);
        const q = Number.isFinite(bas)
          ? yay(frame, bas + Math.round(0.15 * fps), fps, 12, 0.7)
          : 0;
        if (q <= 0) return null;
        return (
          <g key={k} opacity={1 - yuksel}>
            <Etiket
              x={lerp(e.fx, e.x, q)}
              y={lerp(500, e.y, q) + sabit * 26 + Math.sin(t * 1.3 + k) * 3}
              aci={e.a + (1 - q) * 16 + sabit * (k ? 14 : -10)}
              s={(0.4 + 0.6 * q) * (1 - 0.08 * sabit)}
              metin={e.m}
              boyut={e.boyut}
              soluk={sabit}
            />
          </g>
        );
      })}
    </g>
  );
};

/** Gece göğü paneli (yuvarlak köşeli): nokta ışıklar (yıldız şekli yok) + hilal. `parla` 0–1. */
const GokPaneli: React.FC<{ t: number; parla: number }> = ({ t, parla }) => {
  const id = React.useId().replace(/:/g, "");
  const noktalar = Array.from({ length: 40 }, (_, i) => ({
    x: 70 + ((i * 173.3) % 660),
    y: 50 + ((i * 97.7) % 300),
    r: 1.6 + ((i * 7) % 3) * 0.8,
    f: i * 1.7,
  }));
  return (
    <g>
      <defs>
        <linearGradient id={`gp${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1B274A" />
          <stop offset="1" stopColor="#2E416F" />
        </linearGradient>
        <clipPath id={`gk${id}`}>
          <rect x="40" y="20" width="720" height="380" rx="36" />
        </clipPath>
        <mask id={`gm${id}`}>
          <rect x="0" y="0" width="800" height="640" fill="white" />
          <circle cx="672" cy="82" r="27" fill="black" />
        </mask>
      </defs>
      <rect
        x="40"
        y="20"
        width="720"
        height="380"
        rx="36"
        fill={`url(#gp${id})`}
        stroke={K.altin}
        strokeWidth="5"
        filter="drop-shadow(0 14px 18px rgba(30,30,50,0.25))"
      />
      <g clipPath={`url(#gk${id})`}>
        {noktalar.map((n, i) => (
          <circle
            key={i}
            cx={n.x + Math.sin(t * 0.3 + i) * 4}
            cy={n.y}
            r={n.r}
            fill="#FFF6DC"
            opacity={
              (0.3 + 0.3 * Math.sin(t * 1.8 + n.f)) * (0.7 + 0.5 * parla)
            }
          />
        ))}
        <circle cx="658" cy="92" r="30" fill="#F0C760" mask={`url(#gm${id})`} />
      </g>
    </g>
  );
};

/**
 * 4. VİDEO – her söz duyulur. Durumlar:
 * 0 yerde fısıldaşan balonlar · 1 balonlar göğe yükselir, ışık noktası olur (kaybolmaz) ·
 * 2 sakin cevap: gökte tomar belirir · 3 tomarın hâlesi nefes alır, ışıklar çevresinde toplanır ·
 * 4 yeni küçük balonlar da yükselir (her söz) · 5 altta boş gri etiketler belirir (5. âyete köprü).
 */
const GokBalonlar: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 16);
  const yuksel = gecis(frame, baslar, 1, fps, 1.6);
  const cevap = gel(frame, baslar, 2, fps, 15);
  const topla = gecis(frame, baslar, 3, fps, 1.2);
  const herSoz = Number.isFinite(an(baslar, 4))
    ? (frame - an(baslar, 4)) / fps
    : -1;
  const kopru = gel(frame, baslar, 5, fps, 13);
  const halkaBas = Number.isFinite(an(baslar, 3))
    ? an(baslar, 3) + Math.round(0.2 * fps)
    : Infinity;
  const d = Number.isFinite(halkaBas)
    ? darbe(frame, halkaBas, fps)
    : { halka: 0, sars: 0 };
  const balonlar = [
    {
      x: 190,
      y: 525,
      hx: 190,
      hy: 120,
      k: "sag" as const,
      a: -6,
      tx: 250,
      ty: 230,
    },
    {
      x: 400,
      y: 550,
      hx: 400,
      hy: 80,
      k: "sol" as const,
      a: 0,
      tx: 400,
      ty: 360,
    },
    {
      x: 610,
      y: 525,
      hx: 610,
      hy: 140,
      k: "sol" as const,
      a: 6,
      tx: 550,
      ty: 230,
    },
  ];
  return (
    <g>
      <g
        opacity={Math.min(1, giris * 1.5)}
        transform={`translate(0 ${(1 - giris) * 30})`}
      >
        <GokPaneli t={t} parla={yuksel + topla} />
      </g>
      {/* sakin cevap: gökteki tomar */}
      {cevap > 0 ? (
        <g
          opacity={Math.min(1, cevap * 1.4)}
          transform={`translate(0 ${(1 - cevap) * 30})`}
        >
          <ellipse
            cx="400"
            cy="210"
            rx={200 + 20 * Math.sin(t * 1.6) * topla}
            ry={175}
            fill="rgba(233,195,106,0.18)"
          />
          <Parsomen
            x={400}
            y={205 + Math.sin(t * 1.1) * 4}
            s={0.68}
            t={t}
            parlak={0.55 + 0.25 * topla}
            ac={cevap}
            yaz={gecis(frame, baslar, 2, fps, 1.2)}
          />
        </g>
      ) : null}
      <Halka x={400} y={210} q={d.halka} />
      {balonlar.map((b, i) => {
        const q = yay(frame, Math.round((0.2 + i * 0.2) * fps), fps, 12);
        if (q <= 0) return null;
        const u = Math.max(0, Math.min(1, yuksel * 1.25 - i * 0.12));
        const hedefX = lerp(b.hx, b.tx, topla);
        const hedefY = lerp(b.hy, b.ty, topla);
        const x =
          lerp(b.x, hedefX, u) + Math.sin(t * 1.4 + i * 2) * (6 - 3 * u);
        const y = lerp(b.y, hedefY, u * (2 - u)) + Math.sin(t * 1.7 + i) * 4;
        const balonOp = 1 - Math.min(1, u * 1.6);
        return (
          <g key={i}>
            {balonOp > 0.01 ? (
              <g opacity={balonOp}>
                <KonusmaBalonu
                  x={x}
                  y={y}
                  s={q * 0.95 * (1 - 0.5 * u)}
                  aci={b.a}
                  kuyruk={b.k}
                  w={190}
                  h={100}
                  noktalar={t * 1.6 + i * 0.4}
                  koyu={0.5}
                />
              </g>
            ) : null}
            {u > 0.2 ? (
              <g opacity={Math.min(1, (u - 0.2) * 2)}>
                <circle
                  cx={x}
                  cy={y}
                  r={42 + 5 * Math.sin(t * 2 + i)}
                  fill="rgba(240,199,96,0.25)"
                />
                <circle cx={x} cy={y} r={15} fill="#F0C760" />
              </g>
            ) : null}
          </g>
        );
      })}
      {/* her söz: küçük balonlar alttan sürekli yükselir */}
      {herSoz >= 0
        ? Array.from({ length: 6 }, (_, k) => {
            const p = (herSoz - k * 0.35) / 2.2;
            if (p <= 0) return null;
            const pp = Math.min(1, p);
            const x = 140 + ((k * 211) % 520);
            const y = lerp(600, 70 + ((k * 53) % 240), pp * (2 - pp));
            return (
              <g key={k}>
                {pp < 0.6 ? (
                  <KonusmaBalonu
                    x={x}
                    y={y}
                    s={0.5 * (1 - pp)}
                    kuyruk={k % 2 ? "sol" : "sag"}
                    w={160}
                    h={90}
                    noktalar={t * 1.6}
                  />
                ) : null}
                {pp >= 0.4 ? (
                  <circle
                    cx={x}
                    cy={y}
                    r={10}
                    fill="#F0C760"
                    opacity={Math.min(1, (pp - 0.4) * 3)}
                  />
                ) : null}
              </g>
            );
          })
        : null}
      {/* köprü: boş etiketler alttan belirir */}
      {kopru > 0
        ? [
            { x: 180, a: -8 },
            { x: 400, a: 4 },
            { x: 620, a: -5 },
          ].map((e, k) => {
            const q = Number.isFinite(an(baslar, 5))
              ? yay(frame, an(baslar, 5) + Math.round(k * 0.2 * fps), fps, 12)
              : 0;
            return (
              <Etiket
                key={k}
                x={e.x}
                y={lerp(760, 545, q) + Math.sin(t * 1.3 + k) * 3}
                aci={e.a}
                s={1.1}
                metin="?"
                boyut={44}
                soluk={0.6}
              />
            );
          })
        : null}
    </g>
  );
};

export const CIZIMLER: Record<CizimAdi, Cizim> = {
  "etiket-yagmuru": EtiketYagmuru,
  "buyutec-geri": BuyutecGeri,
  "etiket-panosu": EtiketPanosu,
  "kalkan-dusunce": KalkanDusunce,
  ayrim: Ayrim,
  "kagit-ucak": KagitUcakCizim,
  "kum-saati-sonra": KumSaatiSonra,
  "tomar-bildirim": TomarBildirim,
  fisilti: Fisilti,
  "gok-balonlar": GokBalonlar,
};
