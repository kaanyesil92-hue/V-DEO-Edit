/**
 * Sahneye özel illüstrasyonlar (`cizim` sahne türü). Her biri 800×640 SVG alanına çizer
 * ve sahnenin adımlarına (`baslar`) göre durum değiştirir: yeni adımda yeni öğe gelir,
 * eskisi soluklaşır. Yeni çizim eklemek: bu dosyaya bileşen + CIZIMLER kaydı + sema.ts listesi.
 */
import React from "react";
import { Easing, interpolate, interpolateColors, spring } from "remotion";
import { ARAPCA_FONT, BASLIK_FONT } from "../../fontlar";
import type { CizimAdi } from "../../sema";
import { AgacKesiti, AyakIzi, AyakkabiCifti, Bank, Bildirim, Blok, Bulut, Buyutec, Etiket, IsaretRozeti, K, KagitUcak, Kalkan, Kalp, KonusmaBalonu, KumSaati, Muhur, OlayYeriSeridi, parcaYolu, Parsomen, RitimEkrani, Saat, SobeDamga, Fidan, Semsiye, SonraNotu, Steteskop, Terazi, YagmurBulutu, Yaprak, Zarf } from "./kit";
import { HIKAYE_CIZIMLERI } from "./hikaye";
import { HOYUK_CIZIMLERI } from "./hoyuk";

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


/** Eğik yağmur çizgileri; `koru` verilirse şemsiyenin altı kuru kalır. */
const Yagmur: React.FC<{ t: number; op: number; y0?: number; y1?: number; koru?: { x: number; y: number; w: number } | null }> = ({
  t,
  op,
  y0 = 170,
  y1 = 600,
  koru = null,
}) => {
  if (op <= 0.01) return null;
  return (
    <g opacity={op}>
      {Array.from({ length: 46 }, (_, i) => {
        const hiz = 1.25 + (i % 5) * 0.12;
        const p = (((t * hiz + i * 0.137) % 1) + 1) % 1;
        const y = y0 + (y1 - y0) * p;
        const x = 30 + ((i * 97.3) % 740) - (y - y0) * 0.18;
        if (koru && x > koru.x - koru.w && x < koru.x + koru.w && y > koru.y) return null;
        return <line key={i} x1={x} y1={y} x2={x - 7} y2={y + 34} stroke="#7FA3B0" strokeWidth="5" strokeLinecap="round" opacity={0.75} />;
      })}
    </g>
  );
};

/** KANCA: sağanak dört bankı ıslatır; 2. adımda dördüncünün üstünde şemsiye açılır, altı kuru kalır. */
const YagmurSemsiye: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 16);
  const acBas = Number.isFinite(an(baslar, 1)) ? an(baslar, 1) + Math.round(0.1 * fps) : Infinity;
  const acik = Number.isFinite(acBas) ? yay(frame, acBas, fps, 10, 0.6) : 0;
  const d = Number.isFinite(acBas) ? darbe(frame, acBas, fps) : { halka: 0, sars: 0 };
  const islak = interpolate(frame, [0.2 * fps, 1.6 * fps], [0.15, 1], klamp);
  const banklar = [120, 290, 460, 650];
  return (
    <g transform={`translate(${d.sars * 5} ${d.sars * -3})`}>
      <g opacity={Math.min(1, giris * 1.5)} transform={`translate(${Math.sin(t * 0.6) * 10} ${(1 - giris) * -40})`}>
        <YagmurBulutu x={400} y={120} s={1.45} koyu={1} />
      </g>
      <Yagmur t={t} op={Math.min(1, giris * 1.6)} koru={acik > 0.4 ? { x: 650, y: 300, w: 150 * acik } : null} />
      {banklar.map((x, i) => {
        const kuru = i === 3 ? acik : 0;
        return (
          <g key={i} opacity={Math.min(1, giris * 1.5)}>
            {i === 3 && acik > 0 ? <ellipse cx={x} cy={500} rx={150} ry={90} fill="rgba(240,199,96,0.22)" opacity={acik} /> : null}
            <Bank x={x} y={470} s={0.95} islak={islak * (1 - kuru)} t={t} />
          </g>
        );
      })}
      <Halka x={650} y={300} q={d.halka} />
      {acik > 0 ? <Semsiye x={650} y={300 + Math.sin(t * 1.4) * 3} s={0.95 * (0.7 + 0.3 * acik)} acik={acik} aci={-4 + Math.sin(t * 1.1) * 2} /> : null}
    </g>
  );
};

/** Önce · an · sonra şeridi (altta üç durak). */
const Serit: React.FC<{ etkin: number; dolu: number }> = ({ etkin, dolu }) => {
  const xs = [200, 400, 600];
  const adlar = ["ÖNCE", "AN", "SONRA"];
  return (
    <g>
      <line x1="200" x2="600" y1="600" y2="600" stroke={K.kagitKoyu} strokeWidth="8" strokeLinecap="round" />
      <line x1="200" x2={200 + 400 * dolu} y1="600" y2="600" stroke={K.altin} strokeWidth="8" strokeLinecap="round" />
      {xs.map((x, i) => {
        const on = Math.max(0, Math.min(1, etkin - i + 1));
        return (
          <g key={i}>
            <circle cx={x} cy="600" r={14 + 6 * on} fill={interpolateColors(on, [0, 1], [K.kagitKoyu, K.altin])} stroke="#FFFDF6" strokeWidth="4" />
            <text x={x} y="560" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={800} fontSize="30" letterSpacing="2" fill={interpolateColors(on, [0, 1], [K.gri, K.cizgi])}>
              {adlar[i]}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/**
 * ÖNCE · AN · SONRA: 0 bulut toplanır, büyüteç işareti okur · 1 kapalı şemsiye alınır (✓) ·
 * 2 yağmur başlar, şemsiye açılır, bank kuru · 3 yağmur diner, güneş; geride az iz.
 */
const OnceAnSonra: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 16);
  const koyu = ilerle(frame, 0.1 * fps, 1.4 * fps);
  const al = gel(frame, baslar, 1, fps, 12);
  const yagis = gecis(frame, baslar, 2, fps, 0.5);
  const acik = gel(frame, baslar, 2, fps, 10);
  const din = gecis(frame, baslar, 3, fps, 1.0);
  const buyutecGit = Math.max(gecis(frame, baslar, 1, fps, 0.6), 0);
  const etkin = 1 + yagis + din;
  const dolu = yagis * 0.5 + din * 0.5;
  return (
    <g>
      <g opacity={Math.min(1, giris * 1.5)} transform={`translate(${Math.sin(t * 0.6) * 8} ${(1 - giris) * -30 - din * 40})`}>
        <g opacity={1 - din * 0.85}>
          <YagmurBulutu x={400} y={120} s={lerp(0.9, 1.25, koyu)} koyu={koyu} />
        </g>
      </g>
      {din > 0 ? (
        <g opacity={din}>
          <circle cx="620" cy="110" r={70 + 6 * Math.sin(t * 2)} fill="rgba(240,199,96,0.3)" />
          <circle cx="620" cy="110" r="48" fill="#F0C760" stroke={K.altin} strokeWidth="5" />
        </g>
      ) : null}
      {/* işaret okuyan büyüteç */}
      <g opacity={1 - buyutecGit}>
        <Buyutec x={lerp(700, 560, giris) + Math.sin(t * 1.5) * 6} y={150 + buyutecGit * 60} s={0.55} aci={-30} />
        <circle cx={lerp(700, 560, giris)} cy={150} r={60 + 30 * ((t * 0.8) % 1)} fill="none" stroke={K.altin} strokeWidth="5" opacity={(1 - ((t * 0.8) % 1)) * 0.7 * giris} />
      </g>
      <Yagmur t={t} op={yagis * (1 - din)} y0={200} y1={520} koru={acik > 0.4 ? { x: 400, y: 300, w: 150 * acik } : null} />
      <Bank x={400} y={450} s={0.95} islak={0} t={t} />
      {din > 0
        ? [250, 560].map((x, i) => <ellipse key={i} cx={x} cy={510} rx={50 * (1 - din * 0.6)} ry={9} fill="#9DB4BC" opacity={0.5 * (1 - din * 0.5)} />)
        : null}
      {al > 0 ? (
        <g>
          <Semsiye
            x={lerp(lerp(700, 400, al), 400, acik)}
            y={lerp(lerp(360, 300, al), 300, acik) + Math.sin(t * 1.4) * 3}
            s={0.95 * (0.85 + 0.15 * acik)}
            acik={acik * (1 - din * 0.85)}
            aci={lerp(lerp(30, 0, al), -3, acik)}
          />
          {acik < 0.2 ? <IsaretRozeti x={520} y={210} s={0.8 * al} ciz={al} /> : null}
        </g>
      ) : null}
      <g opacity={Math.min(1, giris * 1.5)}>
        <Serit etkin={etkin} dolu={dolu} />
      </g>
    </g>
  );
};

/** KÖK: ع ل م harfleri köke yerleşir, üç dal büyür: alâmet · ilim · âlim. 2. adımda âlim parlar, alâmetten âlime iz okunur. */
const KokAgaci: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 15);
  const dal = ilerle(frame, 0.25 * fps, 1.1 * fps);
  const parla = gel(frame, baslar, 1, fps, 13);
  const iz = gecis(frame, baslar, 1, fps, 1.2);
  const dallar = [
    { m: "alâmet", alt: "işaret", x: 145, y: 200, d: "M 400 470 C 400 360 200 340 160 250" },
    { m: "ilim", alt: "bilgi", x: 400, y: 95, d: "M 400 470 C 400 360 400 260 400 150" },
    { m: "âlim", alt: "bilen", x: 655, y: 200, d: "M 400 470 C 400 360 600 340 640 250" },
  ];
  return (
    <g>
      {dallar.map((b, i) => {
        const q = Math.max(0, Math.min(1, dal * 1.4 - i * 0.2));
        const vurgu = i === 0 ? 1 - parla * 0.4 : i === 2 ? parla : 0.25;
        return (
          <g key={i}>
            <path d={b.d} stroke="#8A5A22" strokeWidth="14" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - q} />
            {q > 0.85 ? (
              <g transform={`translate(${b.x} ${b.y + Math.sin(t * 1.3 + i) * 4}) scale(${Math.min(1, (q - 0.85) / 0.15)})`}>
                <rect x="-125" y="-58" width="250" height="116" rx="58" fill={interpolateColors(vurgu, [0, 1], ["#FFFDF6", "#F6E2AE"])} stroke={interpolateColors(vurgu, [0, 1], [K.cizgi, K.altin])} strokeWidth="6" filter="drop-shadow(0 10px 14px rgba(60,45,15,0.2))" />
                <text y="2" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize="54" fill={interpolateColors(vurgu, [0, 1], [K.cizgi, K.altin])}>
                  {b.m}
                </text>
                <text y="42" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={700} fontSize="30" fill={K.ikincil}>
                  {b.alt}
                </text>
              </g>
            ) : null}
          </g>
        );
      })}
      {/* alâmetten âlime: iz okuyan nokta */}
      {iz > 0 && iz < 1 ? <circle cx={lerp(200, 600, iz)} cy={280 - Math.sin(iz * Math.PI) * 100} r="12" fill={K.altin} /> : null}
      {iz > 0 ? (
        <path d="M 200 280 Q 400 80 600 280" stroke={K.altin} strokeWidth="5" strokeDasharray="10 12" fill="none" opacity={0.8} pathLength={1} strokeDashoffset={0} style={{ clipPath: "none" }} />
      ) : null}
      {/* kök madalyonu */}
      <g opacity={Math.min(1, giris * 1.5)} transform={`translate(400 ${520 + (1 - giris) * 40}) scale(${0.9 + 0.1 * giris})`}>
        <circle r="112" fill="#1F4A3E" stroke={K.altin} strokeWidth="8" filter="drop-shadow(0 14px 18px rgba(30,40,30,0.3))" />
        <circle r="92" fill="none" stroke={K.altin} strokeWidth="2" strokeDasharray="4 7" />
        <text y="26" textAnchor="middle" fontFamily={ARAPCA_FONT} fontSize="78" fill="#FAF4E4" direction="rtl">
          ع ل م
        </text>
      </g>
    </g>
  );
};

/** İZ OKUMA: 0 ayak izleri – gri büyüteç ilk izde kalır, altın büyüteç izi sürer, olay yeri belirir ·
 *  1 steteskop + nabız çizgisi, küçük altın işaret · 2 kesik ağaç, halkalar sayılır. */
const IzOkuma: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 15);
  const s1 = gecis(frame, baslar, 1, fps, 0.7);
  const s2 = gecis(frame, baslar, 2, fps, 0.7);
  const izler = Array.from({ length: 7 }, (_, i) => ({ x: 80 + i * 90, y: 510 - i * 56 + (i % 2 ? 24 : -24), a: 38 }));
  const surus = interpolate(frame, [0.6 * fps, (an(baslar, 1) === Infinity ? 3 * fps : an(baslar, 1) - 0.2 * fps)], [0, 1], { ...klamp, easing: Easing.inOut(Easing.cubic) });
  const k = surus * (izler.length - 1);
  const ki = Math.min(izler.length - 2, Math.floor(k));
  const bx = lerp(izler[ki].x, izler[ki + 1].x, k - ki);
  const by = lerp(izler[ki].y, izler[ki + 1].y, k - ki);
  const nabizCiz = gecis(frame, baslar, 1, fps, 1.4);
  const sayac = Number.isFinite(an(baslar, 2)) ? interpolate(frame, [an(baslar, 2) + 0.3 * fps, an(baslar, 2) + 2.2 * fps], [0, 9], klamp) : 0;
  return (
    <g>
      {/* 0: izler */}
      <g opacity={(1 - s1) * Math.min(1, giris * 1.5)} transform={`translate(${-s1 * 200} 0)`}>
        {izler.map((p, i) => (
          <AyakIzi key={i} x={p.x} y={p.y} s={1.55} aci={p.a} op={Math.min(1, Math.max(0, (frame / fps - 0.1 - i * 0.07) * 4))} />
        ))}
        {surus > 0.95 ? (
          <g>
            <circle cx={705} cy={95} r={52 + 6 * Math.sin(t * 3)} fill="none" stroke={K.altin} strokeWidth="6" strokeDasharray="10 8" />
            <circle cx={705} cy={95} r={14} fill={K.altin} />
          </g>
        ) : null}
        <path d={`M ${izler[6].x} ${izler[6].y} L 705 95`} stroke={K.altin} strokeWidth="5" strokeDasharray="10 10" opacity={surus > 0.9 ? 0.8 : 0} />
        <Buyutec x={izler[0].x + 40} y={izler[0].y - 40} s={0.68} aci={-20} soluk={1} />
        <Buyutec x={bx + 50} y={by - 50} s={0.82} aci={-30} />
      </g>
      {/* 1: steteskop + nabız */}
      {s1 > 0 ? (
        <g opacity={s1 * (1 - s2)} transform={`translate(${(1 - s1) * 200 - s2 * 200} 0)`}>
          <Steteskop x={240} y={330} s={1.3} aci={-8} />
          <path
            d="M 380 400 L 460 400 L 480 360 L 505 450 L 530 330 L 555 420 L 575 400 L 720 400"
            stroke={K.altin}
            strokeWidth="7"
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - nabizCiz}
          />
          {nabizCiz > 0.6 ? <circle cx="530" cy="330" r={14 + 6 * Math.sin(t * 5)} fill={K.altin} opacity={0.9} /> : null}
          {nabizCiz > 0.6 ? <circle cx="530" cy="330" r={34 + 10 * ((t * 1.2) % 1)} fill="none" stroke={K.altin} strokeWidth="4" opacity={1 - ((t * 1.2) % 1)} /> : null}
        </g>
      ) : null}
      {/* 2: ağaç halkaları */}
      {s2 > 0 ? (
        <g opacity={s2} transform={`translate(${(1 - s2) * 200} 0)`}>
          <AgacKesiti x={400} y={300} s={1.4} halka={9} sayac={sayac} />
          <g transform={`translate(640 110) scale(${0.9 + 0.1 * Math.sin(t * 3)})`}>
            <circle r="56" fill={K.altin} stroke="#FFFDF6" strokeWidth="6" filter="drop-shadow(0 10px 12px rgba(60,45,15,0.25))" />
            <text y="20" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize="56" fill="#FFFDF6">
              {Math.floor(sayac)}
            </text>
          </g>
        </g>
      ) : null}
    </g>
  );
};

/**
 * el-ALÎM: 0 bulut, iz, ağaç simgeleri yarım (görünmeyen kısım kesik çizgi), büyüteç "tahmin" ·
 * 1 büyük ışık halkası her şeyi kuşatır, kesik kısımlar tamamlanır · 2 halka nefes alır, simgeler
 * içinde döner · 3 ortada küçük büyüteç parlar (izleyiciye davet).
 */
const ElAlim: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 15);
  const isik = gel(frame, baslar, 1, fps, 16);
  const don = gecis(frame, baslar, 2, fps, 1.5);
  const davet = gel(frame, baslar, 3, fps, 12);
  const simgeler = [0, 1, 2];
  const yer = (i: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3 + don * t * 0.25;
    const r = lerp(0, 190, isik);
    const sira = [
      [135, 250],
      [400, 250],
      [665, 250],
    ][i];
    return [lerp(sira[0], 400 + r * Math.cos(a), isik), lerp(sira[1], 300 + r * Math.sin(a), isik)];
  };
  return (
    <g>
      {isik > 0 ? (
        <g opacity={Math.min(1, isik * 1.3)}>
          <circle cx="400" cy="300" r={300 * isik} fill="rgba(240,199,96,0.16)" />
          <circle cx="400" cy="300" r={275 * isik + 6 * Math.sin(t * 1.6)} fill="none" stroke={K.altin} strokeWidth="8" />
          <circle cx="400" cy="300" r={250 * isik} fill="none" stroke={K.altin} strokeWidth="2" strokeDasharray="4 9" />
        </g>
      ) : null}
      {simgeler.map((i) => {
        const [x, y] = yer(i);
        const tam = isik; // görünmeyen yarı tamamlanır
        return (
          <g key={i} opacity={Math.min(1, giris * 1.5)} transform={`translate(${x} ${y + Math.sin(t * 1.3 + i) * 4}) scale(${0.95 - 0.25 * isik})`}>
            <g clipPath={undefined}>
              {i === 0 ? <YagmurBulutu x={0} y={30} s={0.6} koyu={0.6} /> : null}
              {i === 1 ? (
                <g>
                  <AyakIzi x={-30} y={20} s={1.4} aci={20} />
                  <AyakIzi x={30} y={-20} s={1.4} aci={20} op={tam} />
                  {tam < 1 ? <ellipse cx={30} cy={-20} rx="22" ry="52" fill="none" stroke={K.griKoyu} strokeWidth="4" strokeDasharray="8 8" opacity={1 - tam} transform="rotate(20 30 -20)" /> : null}
                </g>
              ) : null}
              {i === 2 ? <AgacKesiti x={0} y={-10} s={0.55} halka={7} sayac={tam * 7} /> : null}
            </g>
            {tam < 1 ? (
              <circle r="120" fill="none" stroke={K.griKoyu} strokeWidth="4" strokeDasharray="6 10" opacity={0.5 * (1 - tam)} />
            ) : null}
          </g>
        );
      })}
      {/* biz: tahmin eden büyüteç */}
      <g opacity={(1 - isik) * Math.min(1, giris * 1.5)}>
        <Buyutec x={lerp(150, 650, (Math.sin(t * 0.9) + 1) / 2)} y={450} s={0.72} aci={-25} />
        <Etiket x={400} y={575} metin="tahmin" boyut={46} soluk={0.5} />
      </g>
      {davet > 0 ? (
        <g transform={`translate(400 300) scale(${davet})`}>
          <circle r={70 + 6 * Math.sin(t * 3)} fill="rgba(240,199,96,0.35)" />
          <Buyutec x={0} y={-10} s={0.45} aci={-25} />
        </g>
      ) : null}
    </g>
  );
};


/* ───────────── enbiya-110-alim v2: ayakkabılar · üç an · yapboz ───────────── */

const kp = (v: number) => Math.max(0, Math.min(1, v));

/**
 * KANCA (v2): 0 sağanak üç çift ayakkabıyı ıslatır (damlar, su birikir) ·
 * 1 çiftler sola kayar, sağdan dördüncü çift bir şemsiyenin altında kuru gelir (altın parıltı).
 */
const AyakkabiYagmur: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 16);
  const acBas = Number.isFinite(an(baslar, 1)) ? an(baslar, 1) + Math.round(0.08 * fps) : Infinity;
  const rev = Number.isFinite(acBas) ? yay(frame, acBas, fps, 12, 0.7) : 0;
  const acik = Number.isFinite(acBas) ? yay(frame, acBas + Math.round(0.25 * fps), fps, 9, 0.6) : 0;
  const d = Number.isFinite(acBas) ? darbe(frame, acBas + Math.round(0.25 * fps), fps) : { halka: 0, sars: 0 };
  const islak = interpolate(frame, [0.1 * fps, 1.3 * fps], [0.15, 1], klamp);
  const ilk = [140, 400, 660];
  const son = [100, 280, 460];
  const dordX = lerp(920, 660, rev);
  return (
    <g transform={`translate(${d.sars * 5} ${d.sars * -3})`}>
      <g opacity={Math.min(1, giris * 1.5)} transform={`translate(${Math.sin(t * 0.6) * 10} ${(1 - giris) * -60})`}>
        <YagmurBulutu x={400} y={95} s={1.25} koyu={1} />
      </g>
      <Yagmur t={t} op={Math.min(1, giris * 2)} y0={160} y1={580} koru={acik > 0.3 ? { x: dordX, y: 330, w: 165 * acik } : null} />
      {ilk.map((x0, i) => (
        <g key={i} opacity={kp(giris * 1.6 - i * 0.15)}>
          <AyakkabiCifti x={lerp(x0, son[i], rev)} y={500} s={1.22 - 0.24 * rev} islak={islak} t={t + i * 0.3} />
        </g>
      ))}
      {rev > 0 ? (
        <g opacity={Math.min(1, rev * 1.5)}>
          <AyakkabiCifti x={dordX} y={500} s={1.08} islak={0} kuru={acik} t={t} />
        </g>
      ) : null}
      <Halka x={dordX} y={320} q={d.halka} />
      {acik > 0 ? (
        <Semsiye x={dordX} y={330 + Math.sin(t * 1.4) * 3} s={1.0 * (0.6 + 0.4 * acik)} acik={acik} aci={-4 + Math.sin(t * 1.1) * 2} />
      ) : null}
    </g>
  );
};

/**
 * ÜÇ AN: zaman şeridi ÖNCE · AN · SONRA ve altında İŞARET · OLAY · İZ.
 * 0 bulut kararır (işaret) · 1 yağmur yağar (olay) · 2 yağmur diner, güneş, su birikintisi (iz) ·
 * 3 işaretten olaya ileri ok (gelecek), izden olaya geri ok (geçmiş).
 */
const UcAn: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const giris = yay(frame, 0, fps, 15);
  const s1 = gecis(frame, baslar, 1, fps, 0.6);
  const s2 = gecis(frame, baslar, 2, fps, 0.9);
  const ok = gecis(frame, baslar, 3, fps, 1.0);
  const kara = interpolate(frame, [0.1 * fps, 1.5 * fps], [0, 1], klamp) * (1 - 0.8 * s2);
  const birikinti = kp(s1 * 1.1);
  const gunes = gel(frame, baslar, 2, fps, 11);
  const asama = [giris, gel(frame, baslar, 1, fps, 12), gel(frame, baslar, 2, fps, 12)];
  const xs = [175, 400, 625];
  const adlar = ["ÖNCE", "AN", "SONRA"];
  const roller = ["İŞARET", "OLAY", "İZ"];
  const dolu = lerp(0, 0.5, kp(asama[1])) + lerp(0, 0.5, kp(asama[2]));
  return (
    <g>
      {/* bulut: önce kararır, yağmurdan sonra açılır ve kenara çekilir */}
      <g opacity={Math.min(1, giris * 1.5) * (1 - 0.45 * s2)} transform={`translate(${Math.sin(t * 0.5) * 8 - 150 * s2} ${(1 - giris) * -40})`}>
        <g transform="translate(400 135) scale(1.15)">
          <path
            d="M -190 50 Q -230 50 -230 10 Q -230 -36 -176 -40 Q -170 -96 -108 -100 Q -76 -150 -10 -138 Q 50 -168 100 -116 Q 170 -126 186 -60 Q 236 -50 232 0 Q 232 50 186 50 Z"
            fill={interpolateColors(kara, [0, 1], ["#E4E1D8", "#5F6E68"])}
            stroke={K.cizgi}
            strokeWidth="7"
            filter="drop-shadow(0 12px 16px rgba(40,50,45,0.22))"
          />
        </g>
      </g>
      {/* işaretin nabzı: bulutun altında beliren altın halka */}
      {kara > 0.6 && s1 < 0.5 ? (
        <circle cx={400} cy={150} r={170 + 40 * ((t * 1.1) % 1)} fill="none" stroke={K.altin} strokeWidth="5" opacity={(1 - ((t * 1.1) % 1)) * (1 - s1 * 2) * 0.7} />
      ) : null}
      <Yagmur t={t} op={s1 * (1 - s2)} y0={200} y1={392} />
      {gunes > 0 ? (
        <g transform={`translate(600 120) scale(${gunes})`}>
          <circle r={70 + 6 * Math.sin(t * 2)} fill="rgba(240,199,96,0.25)" />
          <circle r="48" fill="#F0C760" stroke={K.altin} strokeWidth="6" />
        </g>
      ) : null}
      {/* zemin + su birikintisi (iz) */}
      <g transform="translate(0 -40)">
      <line x1="110" x2="690" y1="445" y2="445" stroke={K.kagitKoyu} strokeWidth="10" strokeLinecap="round" opacity={Math.min(1, giris * 1.5)} />
      {birikinti > 0 ? (
        <g>
          <ellipse cx={420} cy={452} rx={50 + 150 * birikinti} ry={12 + 12 * birikinti} fill="#9DB4BC" opacity={0.75} />
          <ellipse cx={420} cy={452} rx={(50 + 150 * birikinti) * 0.6} ry={(12 + 12 * birikinti) * 0.5} fill="none" stroke="#FFFFFF" strokeWidth="4" opacity={0.5} />
          {s2 > 0.2 ? (
            <ellipse cx={420} cy={452} rx={260 * (0.4 + 0.6 * ((t * 0.7) % 1))} ry={30 * (0.4 + 0.6 * ((t * 0.7) % 1))} fill="none" stroke={K.altin} strokeWidth="4" opacity={s2 * (1 - ((t * 0.7) % 1))} />
          ) : null}
        </g>
      ) : null}
      </g>
      {/* zaman şeridi */}
      <g opacity={Math.min(1, giris * 1.4)} transform="translate(0 -62)">
        <line x1={xs[0]} x2={xs[2]} y1="560" y2="560" stroke={K.kagitKoyu} strokeWidth="10" strokeLinecap="round" />
        <line x1={xs[0]} x2={xs[0] + (xs[2] - xs[0]) * dolu} y1="560" y2="560" stroke={K.altin} strokeWidth="10" strokeLinecap="round" />
        {xs.map((x, i) => {
          const on = kp(asama[i]);
          const renk = i === 2 ? "#1F4A3E" : i === 0 ? K.altin : K.cizgi;
          return (
            <g key={i}>
              <text x={x} y={676} textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={800} fontSize="28" letterSpacing="2" fill={on > 0.5 ? K.ikincil : K.gri}>
                {adlar[i]}
              </text>
              <circle cx={x} cy={560} r={14 + 6 * on} fill={on > 0.5 ? K.altin : K.kagit} stroke={K.cizgi} strokeWidth="5" />
              <g transform={`translate(${x} 618) scale(${0.6 + 0.4 * on})`} opacity={0.25 + 0.75 * on}>
                <rect x={-92} y={-28} width={184} height={56} rx={28} fill={on > 0.5 ? renk : K.kagit} stroke={renk} strokeWidth="4" />
                <text y={12} textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize="33" letterSpacing="1.5" fill={on > 0.5 ? K.kagit : renk}>
                  {roller[i]}
                </text>
              </g>
            </g>
          );
        })}
        {/* 3: işaret ileriyi, iz geriyi gösterir */}
        {ok > 0 ? (
          <g>
            <path d={`M ${xs[0] + 20} 545 Q 295 470 ${xs[1] - 26} 538`} stroke={K.altin} strokeWidth="8" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ok} />
            <path d={`M ${xs[2] - 20} 545 Q 505 470 ${xs[1] + 26} 538`} stroke="#1F4A3E" strokeWidth="8" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ok} />
            {ok > 0.95 ? (
              <g>
                <path d={`M ${xs[1] - 46} 524 L ${xs[1] - 24} 539 L ${xs[1] - 48} 548`} stroke={K.altin} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <path d={`M ${xs[1] + 46} 524 L ${xs[1] + 24} 539 L ${xs[1] + 48} 548`} stroke="#1F4A3E" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ) : null}
          </g>
        ) : null}
      </g>
    </g>
  );
};

/* ── YAPBOZ: videonun omurgası. Her örnek büyük gelir, sonra tahtadaki yerine oturur. ── */
const PARCA_C = 200;
const yuva = (c: number, r: number) => ({ x: 200 + c * 200, y: 190 + r * 200 });
const YATAY = [
  [1, -1],
  [-1, 1],
];
const DIKEY = [-1, 1, -1];
const parcaKenar = (c: number, r: number): [number, number, number, number] => [
  r === 0 ? 0 : -DIKEY[c],
  c === 2 ? 0 : YATAY[r][c],
  r === 1 ? 0 : DIKEY[c],
  c === 0 ? 0 : -YATAY[r][c - 1],
];
type ParcaTur = "bulut" | "yaprak" | "halka" | "doktor" | "olay";
const PARCALAR: { tur: ParcaTur; c: number; r: number; etiket: "işaret" | "iz"; durum: number }[] = [
  { tur: "bulut", c: 0, r: 0, etiket: "işaret", durum: -1 },
  { tur: "yaprak", c: 1, r: 0, etiket: "işaret", durum: 0 },
  { tur: "halka", c: 2, r: 0, etiket: "iz", durum: 1 },
  { tur: "doktor", c: 0, r: 1, etiket: "işaret", durum: 2 },
  { tur: "olay", c: 2, r: 1, etiket: "iz", durum: 3 },
];
const EKSIK = { c: 1, r: 1 };

/** Parçanın içindeki örnek; `q` 0–1 kendi canlandırması (büyükken oynar, yerine oturunca biter). */
const ParcaIcerik: React.FC<{ tur: ParcaTur; q: number; t: number }> = ({ tur, q, t }) => {
  if (tur === "bulut") return <YagmurBulutu x={0} y={6} s={0.27} koyu={1} />;
  if (tur === "yaprak") {
    const dus = kp(q * 1.4 - 0.3);
    return (
      <g>
        <Yaprak x={-6} y={-6} s={0.62} aci={-18 + Math.sin(t * 1.5) * 4} renk={kp(q * 1.2)} />
        {q < 1 ? <Yaprak x={lerp(36, 58, dus)} y={lerp(-50, 30, dus)} s={0.22} aci={lerp(0, 200, dus)} renk={0.9} /> : null}
      </g>
    );
  }
  if (tur === "halka") return <AgacKesiti x={0} y={-14} s={0.33} halka={9} sayac={q * 9} />;
  if (tur === "doktor") {
    return (
      <g>
        <Steteskop x={-48} y={-6} s={0.34} aci={-6} />
        <path
          d="M -6 8 L 14 8 L 22 -14 L 34 30 L 44 -26 L 54 18 L 62 8 L 78 8"
          stroke={K.altin}
          strokeWidth="5"
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - kp(q * 1.3)}
        />
        {q > 0.7 ? <circle cx="44" cy="-26" r={6 + 2 * Math.sin(t * 6)} fill={K.altin} /> : null}
      </g>
    );
  }
  // olay yeri: şerit + ayakkabı izleri + büyüteç
  return (
    <g>
      <OlayYeriSeridi x={0} y={-46} w={176} aci={-10} ac={kp(q * 2)} />
      <AyakIzi x={-38} y={18} s={0.55} aci={40} op={kp(q * 3 - 0.4)} />
      <AyakIzi x={-6} y={-2} s={0.55} aci={40} op={kp(q * 3 - 0.8)} />
      <Buyutec x={lerp(-50, 40, kp(q * 1.2))} y={lerp(30, 20, kp(q * 1.2))} s={0.3} aci={-30} />
    </g>
  );
};

const ParcaGovde: React.FC<{
  c: number;
  r: number;
  dolgu?: string;
  cizgi?: string;
  kalin?: number;
  kesik?: boolean;
  children?: React.ReactNode;
}> = ({ c, r, dolgu = K.kagit, cizgi = K.cizgi, kalin = 6, kesik = false, children }) => (
  <g>
    <path
      d={parcaYolu(PARCA_C, parcaKenar(c, r))}
      fill={dolgu}
      stroke={cizgi}
      strokeWidth={kalin}
      strokeLinejoin="round"
      strokeDasharray={kesik ? "12 12" : undefined}
      filter={kesik ? undefined : "drop-shadow(0 10px 12px rgba(60,45,15,0.2))"}
    />
    {children}
  </g>
);

const EtiketHap: React.FC<{ metin: "işaret" | "iz" }> = ({ metin }) => {
  const w = metin === "iz" ? 58 : 104;
  const renk = metin === "iz" ? "#1F4A3E" : K.altin;
  return (
    <g transform="translate(0 70)">
      <rect x={-w / 2} y={-17} width={w} height={34} rx={17} fill={renk} />
      <text y={8} textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize="23" fill={K.kagit}>
        {metin}
      </text>
    </g>
  );
};

/**
 * YAPBOZ – durumlar (sahneler arasında cizimAdim ile sürer):
 * 0 tahta (bulut parçası yerinde) + yaprak · 1 ağaç halkası · 2 doktor · 3 olay yeri ·
 * 4 "son parça?" · 5 kök madalyonu (alâmet ↔ âlim) · 6 büyüteç parçaları okur, eksik yerin
 * çevresinde halka ¾'e kadar dolar (anladığın ölçüde) · 7 halka tamamlanamaz (eksik) ·
 * 8 ışık: altın parça iner, tahta tamamlanır (el-Alîm) · 9 tahta ışıkta · 10 bulut parçası öne
 * gelir, büyüteç parlar (davet).
 */
const Yapboz: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const S = (i: number) => an(baslar, i);
  const sn = (i: number) => (Number.isFinite(S(i)) ? (frame - S(i)) / fps : -Infinity);
  const giris = S(0) < 0 ? 1 : yay(frame, 0, fps, 16);
  const merkez = { x: 400, y: 290 };
  // her parçanın büyük gösterimi: 0–0,3 belirir · 2,0'a kadar ortada · 2,0–2,6 yerine uçar
  const parcaHal = PARCALAR.map((p) => {
    if (p.durum < 0) return { var: giris, hero: 0, uc: 1, q: 1, oturma: -1 };
    // önceki parça hâlâ ortadaysa yeni parça 0,35 sn bekler; sonraki durum başlayınca bu parça hemen yerine uçar
    const once = PARCALAR.find((o) => o.durum === p.durum - 1);
    const bekle = once && once.durum >= 0 && sn(once.durum) < 2.6 ? 0.35 : 0;
    const yer = sn(p.durum) - bekle;
    if (yer < 0) return { var: 0, hero: 0, uc: 0, q: 0, oturma: -1 };
    const sonraki = sn(p.durum + 1);
    const zorla = sonraki > -Infinity ? kp(sonraki / 0.35) : 0;
    const kendi = interpolate(yer, [2.0, 2.6], [0, 1], { ...klamp, easing: Easing.inOut(Easing.cubic) });
    const uc = Math.max(kendi, Easing.inOut(Easing.cubic)(zorla));
    const hero = kp(yer / 0.3) * (1 - uc);
    const oturma = Math.max(yer - 2.6, sonraki > -Infinity ? sonraki - 0.35 : -Infinity);
    return { var: kp(yer / 0.25), hero, uc, q: kp(yer / 1.8), oturma };
  });
  const odak = Math.max(0, ...parcaHal.map((h) => (h.var > 0 && h.uc < 1 ? Math.min(h.var, 1 - h.uc) : 0)));
  const soru = gecis(frame, baslar, 4, fps, 0.6);
  const kok = gecis(frame, baslar, 5, fps, 0.7) * (1 - gecis(frame, baslar, 6, fps, 0.6));
  const kokGel = gel(frame, baslar, 5, fps, 13) * (1 - gecis(frame, baslar, 6, fps, 0.6));
  const olcu = gecis(frame, baslar, 6, fps, 2.4);
  const tara = Number.isFinite(S(6)) ? interpolate(frame, [S(6) + 0.3 * fps, S(6) + 2.4 * fps], [0, 1], { ...klamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  const eksik = gecis(frame, baslar, 7, fps, 0.6);
  const isik = gel(frame, baslar, 8, fps, 18);
  const inis = Number.isFinite(S(8))
    ? interpolate(frame, [S(8) + 0.4 * fps, S(8) + 1.4 * fps], [0, 1], { ...klamp, easing: Easing.out(Easing.back(1.4)) })
    : 0;
  const inisDarbe = Number.isFinite(S(8)) ? darbe(frame, S(8) + 1.3 * fps, fps) : { halka: 0, sars: 0 };
  const davet = gel(frame, baslar, 10, fps, 12);
  const tahtaSoluk = Math.max(odak * 0.78, kok * 0.85, davet * 0.8);
  const tahtaOlcek = 1 - 0.07 * Math.max(odak, kok) - 0.25 * davet;
  const ey = yuva(EKSIK.c, EKSIK.r);
  // büyütecin parçaları sırayla okuması
  const yol = PARCALAR.map((p) => yuva(p.c, p.r));
  const k = tara * (yol.length - 1);
  const ki = Math.min(yol.length - 2, Math.floor(k));
  const bx = lerp(yol[ki].x, yol[ki + 1].x, k - ki);
  const by = lerp(yol[ki].y, yol[ki + 1].y, k - ki);
  const halkaDolu = 0.75 * kp((tara - 0.15) / 0.85);
  const altinKenar = isik;
  return (
    <g transform={`translate(${inisDarbe.sars * 4} ${inisDarbe.sars * -3})`}>
      {/* el-Alîm ışığı */}
      {isik > 0 ? (
        <g opacity={Math.min(1, isik * 1.2) * (1 - 0.6 * davet)}>
          <circle cx={400} cy={290} r={420 * isik} fill="rgba(240,199,96,0.15)" />
          <circle cx={400} cy={290} r={370 * isik + 6 * Math.sin(t * 1.6)} fill="none" stroke={K.altin} strokeWidth="8" />
          <circle cx={400} cy={290} r={345 * isik} fill="none" stroke={K.altin} strokeWidth="2" strokeDasharray="4 10" transform={`rotate(${t * 8} 400 290)`} />
        </g>
      ) : null}
      {/* tahta */}
      <g
        opacity={Math.min(1, giris * 1.4) * (1 - tahtaSoluk)}
        transform={`translate(400 ${290 - 60 * davet}) scale(${tahtaOlcek * (0.92 + 0.08 * giris)}) translate(-400 -290)`}
      >
        <rect x={70} y={60} width={660} height={460} rx={34} fill="rgba(241,227,194,0.55)" stroke={K.kagitKoyu} strokeWidth="6" />
        {/* boş yuvalar */}
        {[...PARCALAR.map((p) => ({ c: p.c, r: p.r })), EKSIK].map((y, i) => {
          const m = yuva(y.c, y.r);
          return (
            <g key={`b${i}`} transform={`translate(${m.x} ${m.y})`} opacity={0.45}>
              <ParcaGovde c={y.c} r={y.r} dolgu="rgba(255,249,234,0.4)" cizgi={K.griKoyu} kalin={4} kesik />
            </g>
          );
        })}
        {/* eksik yer: soru, ölçü halkası */}
        <g transform={`translate(${ey.x} ${ey.y})`}>
          {soru > 0 && inis < 0.5 ? (
            <g opacity={soru * (1 - kok)}>
              <circle r={70 + 6 * Math.sin(t * 3)} fill={interpolateColors(eksik, [0, 1], ["rgba(240,199,96,0.28)", "rgba(169,171,162,0.25)"])} />
              <text y={30} textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize={88 + 6 * Math.sin(t * 3)} fill={interpolateColors(eksik, [0, 1], [K.altin, K.griKoyu])}>
                ?
              </text>
            </g>
          ) : null}
          {olcu > 0 && inis < 0.3 ? (
            <g opacity={1 - eksik * (0.35 + 0.25 * Math.sin(t * 7))}>
              <circle r="92" fill="none" stroke={K.kagitKoyu} strokeWidth="12" />
              <circle
                r="92"
                fill="none"
                stroke={interpolateColors(eksik, [0, 1], [K.altin, K.griKoyu])}
                strokeWidth="12"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={`${halkaDolu} 1`}
                transform="rotate(-90)"
              />
            </g>
          ) : null}
        </g>
        {/* yerine oturmuş parçalar */}
        {PARCALAR.map((p, i) => {
          const h = parcaHal[i];
          if (h.uc < 1 || h.var <= 0) return null;
          const m = yuva(p.c, p.r);
          const okundu = olcu > 0 ? kp((tara * (PARCALAR.length - 1) - i) * 3 + 1) * (1 - isik) : 0;
          const otur = h.oturma >= 0 && h.oturma < 0.5 ? Math.sin((h.oturma / 0.5) * Math.PI) * 0.06 : 0;
          return (
            <g key={p.tur} transform={`translate(${m.x} ${m.y}) scale(${(p.durum < 0 ? 0.85 + 0.15 * giris : 1) + otur})`}>
              <ParcaGovde
                c={p.c}
                r={p.r}
                cizgi={interpolateColors(Math.max(okundu, altinKenar), [0, 1], [K.cizgi, K.altin])}
                kalin={6 + 3 * Math.max(okundu, altinKenar)}
                dolgu={interpolateColors(okundu, [0, 1], [K.kagit, "#FFF3D2"])}
              >
                <ParcaIcerik tur={p.tur} q={1} t={t} />
                <EtiketHap metin={p.etiket} />
              </ParcaGovde>
              {h.oturma >= 0 && h.oturma < 0.8 ? (
                <circle r={90 + 80 * (h.oturma / 0.8)} fill="none" stroke={K.altin} strokeWidth={8 * (1 - h.oturma / 0.8)} opacity={0.7 * (1 - h.oturma / 0.8)} />
              ) : null}
            </g>
          );
        })}
        {/* inen altın parça (görünmeyen: yalnız ışık) */}
        {inis > 0 ? (
          <g transform={`translate(${ey.x} ${lerp(-260, ey.y, inis)})`}>
            <circle r={110} fill="rgba(240,199,96,0.35)" opacity={0.6 + 0.4 * Math.sin(t * 2.4)} />
            <ParcaGovde c={EKSIK.c} r={EKSIK.r} dolgu="#F6E2AE" cizgi={K.altin} kalin={9} />
            <circle r={34 + 4 * Math.sin(t * 3)} fill="#FFF7DE" opacity={0.9} />
          </g>
        ) : null}
        <Halka x={ey.x} y={ey.y} q={inisDarbe.halka} />
        {/* ölçü: parçaları okuyan büyüteç */}
        {olcu > 0 && isik < 0.5 ? (
          <g opacity={(1 - isik * 2) * (1 - eksik * 0.6)}>
            <Buyutec x={bx + 36} y={by - 36} s={0.55} aci={-30} soluk={eksik} />
          </g>
        ) : null}
        {/* son parça? – eksik yerin üstünde arayan büyüteç */}
        {soru > 0 && olcu <= 0 ? (
          <g opacity={soru * (1 - kok)}>
            <Buyutec x={ey.x + 90 + Math.sin(t * 1.6) * 16} y={ey.y - 70 + Math.cos(t * 1.3) * 10} s={0.5} aci={-30} />
          </g>
        ) : null}
      </g>
      {/* büyük gösterim: yeni parça ortada */}
      {PARCALAR.map((p, i) => {
        const h = parcaHal[i];
        if (p.durum < 0 || h.var <= 0 || h.uc >= 1) return null;
        const m = yuva(p.c, p.r);
        const x = lerp(merkez.x, m.x, h.uc);
        const y = lerp(merkez.y, m.y, h.uc);
        const s = lerp(1.85, 1, h.uc) * (0.6 + 0.4 * kp(h.var));
        return (
          <g key={`h${p.tur}`} opacity={kp(h.var * 1.5)} transform={`translate(${x} ${y}) scale(${s}) rotate(${(1 - kp(h.var)) * -8})`}>
            <ParcaGovde c={p.c} r={p.r}>
              <ParcaIcerik tur={p.tur} q={h.q} t={t} />
              {h.q > 0.55 ? (
                <g opacity={kp((h.q - 0.55) * 4)}>
                  <EtiketHap metin={p.etiket} />
                </g>
              ) : null}
            </ParcaGovde>
          </g>
        );
      })}
      {/* kök: ع ل م – alâmet ve âlim aynı kökten */}
      {kok > 0 ? (
        <g opacity={Math.min(1, kok * 1.4)}>
          {[
            { m: "alâmet", x: 160, d: "M 296 300 C 260 300 240 300 236 300" },
            { m: "âlim", x: 640, d: "M 504 300 C 540 300 560 300 564 300" },
          ].map((b, i) => {
            const q = kp(kokGel * 1.3 - 0.2 - i * 0.1);
            return (
              <g key={b.m}>
                <path d={i === 0 ? "M 300 300 L 250 300" : "M 500 300 L 550 300"} stroke={K.altin} strokeWidth="10" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - q} />
                <g transform={`translate(${b.x} ${300 + Math.sin(t * 1.3 + i) * 4}) scale(${q})`}>
                  <rect x="-112" y="-48" width="224" height="96" rx="48" fill="#F6E2AE" stroke={K.altin} strokeWidth="7" filter="drop-shadow(0 10px 14px rgba(60,45,15,0.2))" />
                  <text y="17" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize="50" fill={K.altin}>
                    {b.m}
                  </text>
                </g>
              </g>
            );
          })}
          <g transform={`translate(400 300) scale(${0.6 + 0.4 * kokGel})`}>
            <circle r="112" fill="#1F4A3E" stroke={K.altin} strokeWidth="8" filter="drop-shadow(0 14px 18px rgba(30,40,30,0.3))" />
            <circle r="92" fill="none" stroke={K.altin} strokeWidth="2" strokeDasharray="4 7" transform={`rotate(${t * 10})`} />
            <text y="26" textAnchor="middle" fontFamily={ARAPCA_FONT} fontSize="78" fill="#FAF4E4" direction="rtl">
              ع ل م
            </text>
          </g>
          {/* ortak kök: iki uç arasında gidip gelen altın nokta */}
          <path d="M 160 236 Q 400 60 640 236" stroke={K.altin} strokeWidth="5" strokeDasharray="10 12" fill="none" opacity={0.7 * kokGel} />
          {kokGel > 0.5 ? (
            <circle cx={lerp(160, 640, (Math.sin(t * 1.4) + 1) / 2)} cy={236 - Math.sin(((Math.sin(t * 1.4) + 1) / 2) * Math.PI) * 88} r="11" fill={K.altin} />
          ) : null}
        </g>
      ) : null}
      {/* davet: bulut parçası öne çıkar, büyüteç parlar */}
      {davet > 0 ? (
        <g transform={`translate(400 ${300 + (1 - davet) * 60}) scale(${0.6 + 0.9 * davet})`} opacity={kp(davet * 1.4)}>
          <circle r={150 + 8 * Math.sin(t * 2.2)} fill="rgba(240,199,96,0.22)" />
          <ParcaGovde c={0} r={0}>
            <ParcaIcerik tur="bulut" q={1} t={t} />
            <EtiketHap metin="işaret" />
          </ParcaGovde>
          <g transform={`translate(${70 + Math.sin(t * 1.7) * 10} ${-60 + Math.cos(t * 1.4) * 8})`}>
            <circle r={44 + 6 * Math.sin(t * 3)} fill="rgba(240,199,96,0.35)" />
            <Buyutec x={0} y={0} s={0.42} aci={-30} />
          </g>
        </g>
      ) : null}
    </g>
  );
};

/* ───────────── enbiya-110-alim v3: SAKLAMBAÇ – tek dünya, tek oyun ───────────── */

/** Saklambaç ağacı: kalın gövde, yuvarlak taç. */
const SaklambacAgaci: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -64 0 Q -46 -20 -42 -60 L -40 -250 Q 0 -270 40 -250 L 42 -60 Q 46 -20 64 0 Z" fill="#8A5A22" stroke={K.cizgi} strokeWidth="7" strokeLinejoin="round" />
    <path d="M -16 -40 Q -10 -120 -18 -200 M 14 -70 Q 20 -150 12 -220" stroke="#6E4518" strokeWidth="5" fill="none" strokeLinecap="round" />
    <g transform={`rotate(${Math.sin(t * 0.7) * 1.2} 0 -260)`} filter="drop-shadow(0 14px 18px rgba(30,50,30,0.22))">
      <circle cx="-100" cy="-300" r="105" fill="#4F7F46" stroke={K.cizgi} strokeWidth="7" />
      <circle cx="100" cy="-300" r="105" fill="#4F7F46" stroke={K.cizgi} strokeWidth="7" />
      <circle cx="0" cy="-370" r="135" fill="#5E8F4E" stroke={K.cizgi} strokeWidth="7" />
      <circle cx="0" cy="-290" r="110" fill="#5E8F4E" />
      <path d="M -60 -420 Q -20 -450 30 -440" stroke="#8FBF73" strokeWidth="9" fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  </g>
);

/** Dünya yerleşimi (dünya koordinatı; iki sıra, kıvrılan bir yol). */
const DY = {
  agac: { x: 320, y: 540 },
  ayakkabi: { x: 352, y: 512 },
  bulut: { x: 960, y: 220 },
  halka: { x: 1360, y: 410 },
  doktor: { x: 1240, y: 960 },
  polis: { x: 720, y: 980 },
  yarin: { x: 250, y: 1180 },
};
const DAMGALAR = [
  { x: 545, y: 318 },
  { x: 1130, y: 120 },
  { x: 1500, y: 300 },
  { x: 1400, y: 800 },
  { x: 900, y: 880 },
];
const SISLER = [
  { x: 250, y: 1080, r: 190, ne: "fidan" },
  { x: 560, y: 690, r: 130, ne: "kumsaati" },
  { x: 1080, y: 690, r: 130, ne: "zarf" },
] as const;
type Kamera = { x: number; y: number; s: number };
const KAMERA: Kamera[] = [
  { x: 330, y: 290, s: 1.12 }, // 0 sayış
  { x: 345, y: 310, s: 1.12 }, // 1 SOBE
  { x: 400, y: 480, s: 2.1 }, // 2 ayakkabı ucu
  { x: 330, y: 290, s: 1.12 }, // 3 görünen küçük
  { x: 620, y: 330, s: 0.72 }, // 4 hayat da bir saklambaç
  { x: 960, y: 300, s: 1.0 }, // 5 bulut
  { x: 1370, y: 360, s: 1.05 }, // 6 halka
  { x: 1260, y: 930, s: 1.0 }, // 7 doktor
  { x: 760, y: 960, s: 1.0 }, // 8 polis
  { x: 830, y: 650, s: 0.52 }, // 9 örgü (genel)
  { x: 960, y: 330, s: 0.9 }, // 10 bulut + şemsiye
  { x: 830, y: 650, s: 0.52 }, // 11 kök
  { x: 830, y: 650, s: 0.52 }, // 12 ölçü
  { x: 830, y: 650, s: 0.52 }, // 13 tek tek
  { x: 830, y: 650, s: 0.52 }, // 14 ışık
  { x: 830, y: 650, s: 0.52 }, // 15 gizli kalmaz
  { x: 360, y: 330, s: 0.95 }, // 16 sobe dedin?
];

/**
 * SAKLAMBAÇ – videonun tamamı tek bir oyun ve tek bir dünyada geçer (durumlar cizimAdim ile sürer):
 * 0 büyüteç "önüm, arkam, sağım, solum" der gibi dört yana bakar · 1 ağacın yanından ayakkabı ucu
 * görünür → SOBE! · 2 ayakkabı ucuna yakın çekim · 3 geri çekilir, ağacın ardında büyük "?" ·
 * 4 kamera geri çekilip yola koyulur · 5–8 büyüteç camında saklı olan görünür: bulutun ardında
 * yağmur, halkalarda yıllar, ekranda küçük bir ritim kayması, olay yerinde o an → her biri SOBE! ·
 * 9 genel görünüm, altın ip damgaları birbirine bağlar (olay örgüsü) · 10 ip buluttan şemsiyeye
 * uzanır, şemsiye önceden açılır · 11 büyük büyüteç, camında ع ل م · 12 çevresindeki ölçü halkası
 * damgalarla dolar ama tamamlanmaz · 13 sisli köşeler, küçük büyüteç tek tek zıplar · 14 ışık bütün
 * sisi aynı anda kaldırır · 15 aydınlık dünya · 16 ağaca dönüş, SOBE! nefes alır, "yorumlara yaz".
 */
const Saklambac: Cizim = ({ frame, fps, baslar }) => {
  const t = frame / fps;
  const S = (i: number) => an(baslar, i);
  const yerel = (i: number) => (Number.isFinite(S(i)) ? (frame - S(i)) / fps : -Infinity);
  const giris = S(0) < 0 ? 1 : yay(frame, 0, fps, 16);
  // kamera: her durumda bir öncekinden yenisine 0,8 sn'de süzülür
  let kam: Kamera = KAMERA[0];
  for (let i = 1; i < KAMERA.length; i++) {
    const y = yerel(i);
    if (y <= 0) break;
    const q = Easing.inOut(Easing.cubic)(kp(y / 0.8));
    kam = { x: lerp(kam.x, KAMERA[i].x, q), y: lerp(kam.y, KAMERA[i].y, q), s: lerp(kam.s, KAMERA[i].s, q) };
  }
  const ekran = (wx: number, wy: number) => ({ x: 400 + (wx - kam.x) * kam.s, y: 320 + (wy - kam.y) * kam.s });
  // SOBE anları (dünya damgaları): 0 ağaç (durum 1), 1–4 örnekler (durum 5–8)
  const sobeAn = [Number.isFinite(S(1)) ? S(1) + 0.08 * fps : Infinity, ...[5, 6, 7, 8].map((i) => (Number.isFinite(S(i)) ? S(i) + 1.25 * fps : Infinity))];
  const damgaQ = sobeAn.map((b) => (frame < b ? 0 : spring({ frame: frame - b, fps, config: { damping: 11, mass: 0.55 } })));
  const sars = sobeAn.reduce((a, b) => {
    const d = Number.isFinite(b) ? darbe(frame, b, fps) : { sars: 0 };
    return a + d.sars * (b === sobeAn[0] ? 1.6 : 0.7);
  }, 0);
  // ayakkabı ucu: 1. durumdan biraz önce görünür
  const peek = Number.isFinite(S(1)) ? interpolate(frame, [S(1) - 0.55 * fps, S(1) - 0.15 * fps], [0, 1], { ...klamp, easing: Easing.out(Easing.back(1.6)) }) : 0;
  // büyüteç (dünya): kancada dört yana bakar, sonra ayakkabıya kilitlenir; 5–8'de örneklere gider
  const bakis = [
    { x: 320, y: 590 }, // önüm
    { x: 320, y: 30 }, // arkam
    { x: 560, y: 300 }, // sağım
    { x: 80, y: 300 }, // solum
  ];
  let lx = 320;
  let ly = 300;
  let lensGor = Math.min(1, giris * 2);
  {
    const yb = frame / fps;
    const k = interpolate(yb, [0.15, 0.55, 0.95, 1.35], [0, 1, 2, 3], klamp);
    const ki = Math.min(2, Math.floor(k));
    const ease = Easing.inOut(Easing.cubic)(k - ki);
    lx = lerp(bakis[ki].x, bakis[ki + 1].x, ease);
    ly = lerp(bakis[ki].y, bakis[ki + 1].y, ease);
    if (yb < 0.15) {
      lx = bakis[0].x;
      ly = bakis[0].y;
    }
    const kilit = Number.isFinite(S(1)) ? interpolate(frame, [S(1) - 0.4 * fps, S(1)], [0, 1], { ...klamp, easing: Easing.out(Easing.cubic) }) : 0;
    lx = lerp(lx, DY.ayakkabi.x + 128, kilit);
    ly = lerp(ly, DY.ayakkabi.y - 74, kilit);
    if (yerel(2) > 0) lensGor *= 1 - kp(yerel(2) / 0.3);
  }
  // örneklerde büyütecin yolu: (giriş → bulma noktası)
  const ornekYol: Record<number, { a: { x: number; y: number }; b: { x: number; y: number } }> = {
    5: { a: { x: 780, y: 470 }, b: { x: 960, y: 360 } },
    6: { a: { x: 1180, y: 250 }, b: { x: 1360, y: 400 } },
    7: { a: { x: 1080, y: 820 }, b: { x: 1290, y: 935 } },
    8: { a: { x: 520, y: 1120 }, b: { x: 860, y: 1050 } },
  };
  let aktifOrnek = -1;
  for (const i of [5, 6, 7, 8]) {
    const y = yerel(i);
    const sonra = yerel(i + 1);
    if (y > 0 && !(sonra > 0)) aktifOrnek = i;
  }
  let lensQ = 0; // bulma ilerlemesi
  if (aktifOrnek > 0) {
    const y = yerel(aktifOrnek);
    const yol = ornekYol[aktifOrnek];
    const m = Easing.inOut(Easing.cubic)(kp((y - 0.35) / 0.75));
    lx = lerp(yol.a.x, yol.b.x, m);
    ly = lerp(yol.a.y, yol.b.y, m);
    lensGor = kp((y - 0.25) / 0.25);
    lensQ = kp((y - 0.9) / 0.4);
  } else if (yerel(5) > 0) {
    lensGor = 0;
  }
  // 13: küçük büyüteç damgalar arasında tek tek zıplar
  const tektek = yerel(13) > 0 && !(yerel(14) > 0.6);
  let zx = 0;
  let zy = 0;
  if (tektek) {
    const yy = Math.max(0, yerel(13));
    const k = (yy * 1.6) % DAMGALAR.length;
    const ki = Math.floor(k);
    const sonraki = (ki + 1) % DAMGALAR.length;
    const f = kp((k - ki) * 2.2);
    zx = lerp(DAMGALAR[ki].x, DAMGALAR[sonraki].x, Easing.inOut(Easing.cubic)(f));
    zy = lerp(DAMGALAR[ki].y, DAMGALAR[sonraki].y, Easing.inOut(Easing.cubic)(f)) - Math.sin(f * Math.PI) * 120;
  }
  const isik = gel(frame, baslar, 14, fps, 18);
  const sisKalk = kp(yerel(14) / 1.0);
  const ip = gecis(frame, baslar, 9, fps, 2.2);
  const semsiye = gel(frame, baslar, 10, fps, 10);
  const semsiyeIp = gecis(frame, baslar, 10, fps, 0.8);
  const kok = gel(frame, baslar, 11, fps, 14) * (1 - gecis(frame, baslar, 13, fps, 0.6));
  const olcu = gecis(frame, baslar, 12, fps, 2.0);
  const dunyaSoluk = Math.max(kok * 0.82, 0);
  const davet = gel(frame, baslar, 16, fps, 12);
  const soru = gel(frame, baslar, 3, fps, 12) * (1 - gecis(frame, baslar, 4, fps, 0.5));
  const yagmurBul = yerel(5) > 0 ? kp((yerel(5) - 0.9) / 0.4) : 0;
  const halkaBul = yerel(6) > 0 ? kp((yerel(6) - 0.8) / 0.8) : 0;
  const ritimBul = yerel(7) > 0 ? kp((yerel(7) - 0.9) / 0.4) : 0;
  const anBul = yerel(8) > 0 ? kp((yerel(8) - 0.9) / 0.4) : 0;
  const damgaOlcek = Math.min(Math.max(1, 0.62 / kam.s), 1.1 / kam.s);
  const kok2 = kok; // ekran katmanı görünürlüğü
  const lensR = 62;

  // büyüteç camında görünen saklı şey (dünya koordinatı)
  const saklilar = (
    <g>
      {/* bulutun ardındaki yağmur */}
      {Array.from({ length: 16 }, (_, i) => {
        const p = (((t * 1.4 + i * 0.173) % 1) + 1) % 1;
        const x = 820 + ((i * 53) % 290) - p * 30;
        const y = 300 + 200 * p;
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke="#6F98A6" strokeWidth="6" strokeLinecap="round" />;
      })}
      {/* doktor: ritimdeki küçük kayma */}
      <circle cx={1290} cy={930} r={20 + 4 * Math.sin(t * 6)} fill={K.altin} opacity={0.85} />
      {/* olay yeri: o an */}
      <Saat x={860} y={1050} s={0.75} t={t} parlak={1} />
    </g>
  );

  return (
    <g transform={`translate(${sars * 6} ${sars * -4})`}>
      <defs>
        <clipPath id="saklambac-lens">
          <circle cx={lx} cy={ly} r={lensR} />
        </clipPath>
        {/* dünya bir pencereden görünür: kenarları yumuşakça kaybolur, yazı alanına taşmaz */}
        <filter id="saklambac-yumusak" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <mask id="saklambac-pencere" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1200" height="1040">
          <rect x="-10" y="-30" width="820" height="680" rx="60" fill="#FFFFFF" filter="url(#saklambac-yumusak)" />
        </mask>
      </defs>
      {/* el-Alîm ışığı (dünyanın arkasında) */}
      {isik > 0 ? (
        <g opacity={Math.min(1, isik * 1.3) * (1 - 0.5 * davet)}>
          <circle cx={400} cy={320} r={520 * isik} fill="rgba(240,199,96,0.16)" />
          <circle cx={400} cy={320} r={380 * isik + 6 * Math.sin(t * 1.6)} fill="none" stroke={K.altin} strokeWidth="7" />
          <circle cx={400} cy={320} r={350 * isik} fill="none" stroke={K.altin} strokeWidth="2" strokeDasharray="4 10" transform={`rotate(${t * 8} 400 320)`} />
        </g>
      ) : null}
      <g mask="url(#saklambac-pencere)">
      <g opacity={Math.min(1, giris * 1.5) * (1 - dunyaSoluk)} transform={`translate(400 320) scale(${kam.s}) translate(${-kam.x} ${-kam.y})`}>
        {/* yol: iki sırayı bağlayan kıvrım */}
        <path d="M 60 560 L 1500 560 Q 1600 560 1600 660 L 1600 1100 Q 1600 1200 1500 1200 L 60 1200" fill="none" stroke="#EADBB8" strokeWidth="40" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 60 560 L 1500 560 Q 1600 560 1600 660 L 1600 1100 Q 1600 1200 1500 1200 L 60 1200" fill="none" stroke="#FFF9EA" strokeWidth="5" strokeDasharray="22 22" strokeLinecap="round" />
        {/* saklı nesneler (sis kalkınca görünür) */}
        <g opacity={0.25 + 0.75 * sisKalk}>
          <Fidan x={DY.yarin.x} y={DY.yarin.y - 20} s={1.1} b={0.3 + 0.7 * sisKalk} />
          <KumSaati x={560} y={690} s={0.55} t={t} akis={1} />
          <Zarf x={1080} y={690} s={0.6} acik={sisKalk} parlak={sisKalk} />
        </g>
        {/* bulut + (öngörü) şemsiye */}
        <g transform={`translate(${Math.sin(t * 0.5) * 8} 0)`}>
          <YagmurBulutu x={DY.bulut.x} y={DY.bulut.y} s={1.0} koyu={1} />
        </g>
        {yagmurBul > 0 && aktifOrnek !== 5 ? (
          <g opacity={0.35}>
            {[840, 910, 980, 1050].map((x, i) => (
              <line key={i} x1={x} y1={300 + ((t * 60 + i * 30) % 120)} x2={x - 6} y2={326 + ((t * 60 + i * 30) % 120)} stroke="#6F98A6" strokeWidth="5" strokeLinecap="round" strokeDasharray="6 6" />
            ))}
          </g>
        ) : null}
        {semsiye > 0 ? (
          <g>
            <Halka x={960} y={430} q={semsiyeIp > 0.5 ? kp((semsiyeIp - 0.5) * 2) : 0} />
            <Semsiye x={960} y={440} s={0.75 * (0.6 + 0.4 * semsiye)} acik={semsiye} aci={-4 + Math.sin(t * 1.1) * 2} />
          </g>
        ) : null}
        {/* kesik ağaç */}
        <AgacKesiti x={DY.halka.x} y={DY.halka.y} s={0.85} halka={9} sayac={halkaBul * 9} />
        {halkaBul > 0 ? (
          <g transform={`translate(1360 300) scale(${spring({ frame: Math.max(0, frame - (S(6) + 1.0 * fps)), fps, config: { damping: 11 } })})`}>
            <rect x="-82" y="-34" width="164" height="68" rx="34" fill={K.altin} stroke="#FFFDF6" strokeWidth="5" />
            <text y="16" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize="42" fill="#FFFDF6">
              {Math.round(halkaBul * 9)} yıl
            </text>
          </g>
        ) : null}
        {/* doktor: steteskop + ritim ekranı */}
        <Steteskop x={1060} y={980} s={0.95} aci={-6} />
        <RitimEkrani x={1300} y={910} s={0.95}>
          <path d="M -100 10 L -50 10 L -38 -20 L -26 34 L -14 10 L 14 10 L 20 -2 L 30 16 L 40 10 L 100 10" stroke={K.cizgi} strokeWidth="6" fill="none" strokeLinejoin="round" />
          {ritimBul > 0 ? <circle cx={20} cy={4} r={16 + 4 * Math.sin(t * 6)} fill="none" stroke={K.altin} strokeWidth="5" opacity={ritimBul} /> : null}
        </RitimEkrani>
        {/* olay yeri */}
        <OlayYeriSeridi x={720} y={860} w={480} aci={-6} />
        {[0, 1, 2, 3, 4].map((i) => (
          <AyakIzi key={i} x={500 + i * 80} y={1150 - i * 22 + (i % 2 ? 14 : -14)} s={0.9} aci={75} />
        ))}
        {anBul > 0 && aktifOrnek !== 8 ? <Saat x={860} y={1050} s={0.75} t={t} parlak={anBul} /> : null}
        {/* saklambaç ağacı ve ayakkabı ucu (ağacın arkasında) */}
        <AyakkabiCifti x={lerp(298, DY.ayakkabi.x, peek)} y={DY.ayakkabi.y + 4} s={0.72} t={t} tek />
        <SaklambacAgaci x={DY.agac.x} y={DY.agac.y} t={t} />
        {soru > 0 ? (
          <g transform={`translate(${DY.agac.x - 150} 150) scale(${soru})`} opacity={soru}>
            <circle r={70 + 6 * Math.sin(t * 3)} fill="rgba(240,199,96,0.35)" />
            <text y="34" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize={100} fill={K.altin}>
              ?
            </text>
          </g>
        ) : null}
        {/* sisler */}
        {SISLER.map((f, i) =>
          sisKalk < 1 ? (
            <g key={i} opacity={(1 - sisKalk) * 0.92} transform={`translate(${f.x + Math.sin(t * 0.4 + i) * 12} ${f.y})`}>
              <ellipse rx={f.r * 1.3} ry={f.r * 0.75} fill="#E7E4DC" />
              <ellipse cx={-f.r * 0.5} cy={-f.r * 0.3} rx={f.r * 0.8} ry={f.r * 0.55} fill="#EFEDE6" />
              <ellipse cx={f.r * 0.6} cy={-f.r * 0.2} rx={f.r * 0.7} ry={f.r * 0.5} fill="#EFEDE6" />
            </g>
          ) : null,
        )}
        {/* olay örgüsü: altın ip */}
        {ip > 0 ? (
          <g>
            <path
              d={`M ${DAMGALAR.map((d) => `${d.x} ${d.y}`).join(" L ")} L ${DY.yarin.x + 40} ${DY.yarin.y - 140}`}
              stroke={K.altin}
              strokeWidth={9}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - ip}
            />
            {ip > 0.95 ? (
              <circle cx={DY.yarin.x + 40} cy={DY.yarin.y - 140} r={22 + 6 * Math.sin(t * 3)} fill={K.altin} opacity={0.8} />
            ) : null}
          </g>
        ) : null}
        {semsiyeIp > 0 ? (
          <path d={`M ${DAMGALAR[1].x} ${DAMGALAR[1].y} Q 1160 380 ${960 + 60} 400`} stroke={K.altin} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - semsiyeIp} />
        ) : null}
        {/* büyüteç: camında saklı olan görünür */}
        {lensGor > 0 ? (
          <g opacity={lensGor}>
            <g clipPath="url(#saklambac-lens)">
              <circle cx={lx} cy={ly} r={lensR} fill="rgba(255,249,234,0.85)" />
              {aktifOrnek > 0 ? <g opacity={lensQ}>{saklilar}</g> : null}
            </g>
            <Buyutec x={lx} y={ly} s={0.8} aci={-30} />
          </g>
        ) : null}
        {tektek ? (
          <g opacity={1 - kp(yerel(14) / 0.6)}>
            <Buyutec x={zx} y={zy} s={1.0} aci={-30} />
          </g>
        ) : null}
        {/* SOBE! damgaları */}
        {DAMGALAR.map((d, i) =>
          damgaQ[i] > 0 ? (
            <g key={i}>
              <SobeDamga x={d.x} y={d.y} s={(i === 0 ? 1.0 : 0.8) * damgaOlcek * (i === 0 && davet > 0 ? 1 + 0.06 * Math.sin(t * 4) : 1)} aci={i % 2 ? 8 : -10} q={damgaQ[i]} />
              {Number.isFinite(sobeAn[i]) ? <Halka x={d.x} y={d.y} q={interpolate(frame, [sobeAn[i] + 2, sobeAn[i] + 0.7 * fps], [0, 1], klamp)} /> : null}
            </g>
          ) : null,
        )}
      </g>
      </g>
      {/* kök: büyük büyüteç, camında ع ل م; ölçü halkası dolar ama tamamlanmaz */}
      {kok2 > 0 ? (
        <g opacity={Math.min(1, kok2 * 1.4)}>
          {DAMGALAR.map((d, i) => {
            const e = ekran(d.x, d.y);
            const u = kp((olcu * 1.2 - i * 0.15) / 0.5);
            if (u <= 0 || u >= 1) return null;
            return <circle key={i} cx={lerp(e.x, 400, u)} cy={lerp(e.y, 300, u)} r={14} fill={K.altin} />;
          })}
          <g transform={`translate(400 300) scale(${0.7 + 0.3 * kok2})`}>
            <circle r="150" fill="#1F4A3E" stroke={K.altin} strokeWidth="10" filter="drop-shadow(0 16px 22px rgba(30,40,30,0.3))" />
            <rect x="-22" y="150" width="44" height="170" rx="18" fill="#8A5A22" stroke={K.cizgi} strokeWidth="6" transform="rotate(-30)" />
            <circle r="128" fill="none" stroke={K.altin} strokeWidth="2" strokeDasharray="4 8" transform={`rotate(${t * 10})`} />
            <text y="32" textAnchor="middle" fontFamily={ARAPCA_FONT} fontSize="96" fill="#FAF4E4" direction="rtl">
              ع ل م
            </text>
            {olcu > 0 ? (
              <g>
                <circle r="178" fill="none" stroke={K.kagitKoyu} strokeWidth="16" />
                <circle r="178" fill="none" stroke={K.altin} strokeWidth="16" strokeLinecap="round" pathLength={1} strokeDasharray={`${0.78 * olcu} 1`} transform="rotate(-90)" />
              </g>
            ) : null}
          </g>
          {[
            { m: "âlim", x: 150 },
            { m: "alâmet", x: 650 },
          ].map((b, i) => {
            const q = kp(kok2 * 1.3 - 0.25 - i * 0.1) * (1 - olcu);
            return q > 0 ? (
              <g key={b.m} transform={`translate(${b.x} ${92 + Math.sin(t * 1.3 + i) * 4}) scale(${q})`}>
                <rect x="-104" y="-44" width="208" height="88" rx="44" fill="#F6E2AE" stroke={K.altin} strokeWidth="7" />
                <text y="16" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={900} fontSize="46" fill={K.altin}>
                  {b.m}
                </text>
              </g>
            ) : null;
          })}
        </g>
      ) : null}
      {/* davet: yorumlara yaz */}
      {davet > 0 ? (
        <g opacity={davet} transform={`translate(0 ${(1 - davet) * 20})`}>
          <Etiket x={560} y={70} metin="yorumlara yaz" boyut={34} altin />
        </g>
      ) : null}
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
  "yagmur-semsiye": YagmurSemsiye,
  "once-an-sonra": OnceAnSonra,
  "kok-agaci": KokAgaci,
  "iz-okuma": IzOkuma,
  "el-alim": ElAlim,
  "ayakkabi-yagmur": AyakkabiYagmur,
  "uc-an": UcAn,
  yapboz: Yapboz,
  saklambac: Saklambac,
  ...HIKAYE_CIZIMLERI,
  ...HOYUK_CIZIMLERI,
};
