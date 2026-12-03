/**
 * Sahneye özel illüstrasyonlar (`cizim` sahne türü). Her biri 800×640 SVG alanına çizer
 * ve sahnenin adımlarına (`baslar`) göre durum değiştirir: yeni adımda yeni öğe gelir,
 * eskisi soluklaşır. Yeni çizim eklemek: bu dosyaya bileşen + CIZIMLER kaydı + sema.ts listesi.
 */
import React from "react";
import { Easing, interpolate, spring } from "remotion";
import { BASLIK_FONT } from "../../fontlar";
import type { CizimAdi } from "../../sema";
import { Blok, Buyutec, Bulut, Etiket, IsaretRozeti, K, KagitUcak, Kalkan, Muhur, Parsomen, Terazi, Zarf } from "./kit";

export type CizimProps = { frame: number; fps: number; baslar: number[]; adim: number };
type Cizim = React.FC<CizimProps>;

const klamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const yumusak = Easing.bezier(0.16, 1, 0.3, 1);
const ilerle = (frame: number, bas: number, sure: number) =>
  interpolate(frame, [bas, bas + sure], [0, 1], { ...klamp, easing: yumusak });
const yay = (frame: number, bas: number, fps: number, damping = 13, mass = 0.8) =>
  frame < bas ? 0 : spring({ frame: frame - bas, fps, config: { damping, mass } });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** i. adım geçildiyse 0→1 soluklaşma. */
const solukAdim = (frame: number, baslar: number[], i: number) =>
  i + 1 < baslar.length ? interpolate(frame, [baslar[i + 1], baslar[i + 1] + 12], [0, 1], klamp) : 0;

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
    <circle cx={x} cy={y} r={60 + 110 * q} fill="none" stroke={K.altin} strokeWidth={10 * (1 - q)} opacity={0.6 * (1 - q)} />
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
      <g opacity={Math.min(1, giris * 1.5)} transform={`translate(0 ${(1 - giris) * 30})`}>
        <Parsomen x={400} y={330} s={0.95} t={t} parlak={0.4 + 0.4 * d.halka * (1 - d.halka) * 4} ac={ilerle(frame, 0, 0.55 * fps)} yaz={ilerle(frame, 0.2 * fps, 0.9 * fps)} />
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
      {muhur > 0 ? <Muhur x={565} y={470} s={1.8 - 0.8 * muhur} aci={-14 + (1 - muhur) * 10} /> : null}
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
  const by = lerp(lerp(140, 250, gel), 470, git) + Math.sin(t * 1.6) * 6 * (1 - git);
  return (
    <g>
      <g opacity={Math.min(1, giris * 1.5)} transform={`translate(0 ${(1 - giris) * 40})`}>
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
  const parla = baslar[3] !== undefined ? ilerle(frame, baslar[3], 0.8 * fps) : 0;
  const muhurBas = baslar[4] !== undefined ? baslar[4] + Math.round(0.5 * fps) : Infinity;
  const muhur = Number.isFinite(muhurBas) ? yay(frame, muhurBas, fps, 9, 0.7) : 0;
  const d = Number.isFinite(muhurBas) ? darbe(frame, muhurBas, fps) : { halka: 0, sars: 0 };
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
              aci={e.a + (1 - q) * 14 + Math.sin(t * 1.2 + i) * 1.2 + soluk * (i % 2 ? 7 : -7)}
              s={(1.3 - 0.3 * q) * (1 - 0.08 * soluk)}
              metin={e.m}
              boyut={46}
              soluk={soluk}
            />
          </g>
        );
      })}
      <Halka x={560} y={470} q={d.halka} />
      {muhur > 0 ? <Muhur x={560} y={470} s={1.7 - 0.7 * muhur} aci={-12 + (1 - muhur) * 10} /> : null}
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
  const kalkan = Number.isFinite(b1) ? yay(frame, b1 + Math.round(0.7 * fps), fps, 12, 0.9) : 0;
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
              <line key={i} x1={-90} x2={i === 2 ? 30 : 90} y1={-56 + i * 36} y2={-56 + i * 36} stroke={K.altin} strokeWidth="10" strokeLinecap="round" opacity={0.75} />
            ))}
          </Bulut>
        </g>
      ) : null}
      {kalkan > 0 ? <Kalkan x={400} y={lerp(700, 440, kalkan)} s={0.95} /> : null}
      {frame >= okBas
        ? [0, 1, 2].map((i) => {
            const periyot = 1.5 * fps;
            const yerel = (frame - okBas - i * 0.5 * fps) % periyot;
            if (frame - okBas < i * 0.5 * fps) return null;
            const p = yerel / periyot;
            const vur = 0.45;
            const y = 360 + i * 70;
            const x = p < vur ? lerp(860, 520, p / vur) : lerp(520, 640, (p - vur) / (1 - vur));
            const yy = p < vur ? y : y - 60 * ((p - vur) / (1 - vur));
            const op = p < vur ? Math.min(1, p * 6) : 1 - (p - vur) / (1 - vur);
            const aci = p < vur ? 180 : 180 + 40;
            return (
              <g key={i} transform={`translate(${x} ${yy}) rotate(${aci})`} opacity={op}>
                <line x1="0" y1="0" x2="-70" y2="0" stroke={K.altin} strokeWidth="8" strokeLinecap="round" />
                <path d="M 0 0 L -18 -12 M 0 0 L -18 12" stroke={K.altin} strokeWidth="8" strokeLinecap="round" />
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
  const solSoluk = Number.isFinite(b1) ? ilerle(frame, b1, 0.6 * fps) * 0.35 : 0;
  return (
    <g>
      {panelGit < 1 ? (
        <g opacity={1 - panelGit}>
          {/* sol panel */}
          <g opacity={Math.min(1, sol * 1.4) * (1 - solSoluk)} transform={`translate(0 ${(1 - sol) * 30})`}>
            <Parsomen x={195} y={320} s={0.78} t={t} parlak={0.45} />
            <Buyutec x={255 + Math.sin(t * 1.4) * 14} y={290 + Math.cos(t * 1.2) * 10} s={0.8} aci={Math.sin(t * 0.8) * 8} />
            <IsaretRozeti x={330} y={110} s={1.05} ciz={ilerle(frame, (baslar[0] ?? 0) + 12, 0.5 * fps)} />
            <text x="200" y="580" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={800} fontSize="38" fill={K.altin}>
              Soru sormak
            </text>
          </g>
          <line x1="400" y1="80" x2="400" y2={80 + 470 * sol} stroke={K.cizgi} strokeOpacity="0.18" strokeWidth="4" strokeDasharray="10 12" />
          {/* sağ panel */}
          {[0, 1, 2, 3].map((i) => {
            if (!Number.isFinite(b1)) return null;
            const q = yay(frame, b1 + Math.round((0.25 + i * 0.32) * fps), fps, 13, 0.7);
            if (q <= 0) return null;
            return (
              <g
                key={i}
                opacity={Math.min(1, q * 2)}
                transform={`translate(0 ${(1 - q) * -200}) rotate(${(i % 2 ? 3 : -3) * q + Math.sin(t * 1.5 + i) * 1.2 * q} 600 ${480 - i * 82})`}
              >
                <g transform={`translate(600 ${480 - i * 82}) scale(1.25) translate(-600 ${-(480 - i * 82)})`}>
                  <Blok x={600 + (i % 2 ? 8 : -8)} y={480 - i * 82} metin="şart" soluk={0.6} />
                </g>
              </g>
            );
          })}
          {Number.isFinite(b1) ? (
            <g opacity={ilerle(frame, b1 + 1.6 * fps, 0.4 * fps)}>
              <IsaretRozeti x={720} y={110} s={1.05} tik={false} ciz={ilerle(frame, b1 + 1.6 * fps, 0.5 * fps)} />
              <text x="600" y="580" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={800} fontSize="38" fill={K.griKoyu}>
                Şart üstüne şart
              </text>
            </g>
          ) : null}
        </g>
      ) : null}
      {terazi > 0 ? (
        <g opacity={Math.min(1, terazi * 1.5)} transform={`translate(0 ${(1 - terazi) * 40})`}>
          <Terazi
            x={400}
            y={190}
            s={0.95}
            egim={Math.sin(t * 0.9) * 7}
            sol={<Buyutec x={0} y={-10} s={0.38} />}
            sag={<Muhur x={0} y={0} s={0.5} aci={0} metin="BAHANE" />}
          />
          <text x={400 - 225} y="470" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={800} fontSize="32" fill={K.altin}>
            delil
          </text>
          <text x={400 + 225} y="470" textAnchor="middle" fontFamily={BASLIK_FONT} fontWeight={800} fontSize="32" fill={K.griKoyu}>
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
  const p = interpolate(frame, [4, 4 + 1.8 * fps], [0, 1], { ...klamp, easing: Easing.inOut(Easing.cubic) });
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
  const izler = Array.from({ length: 34 }, (_, i) => i / 34).filter((u) => u < p - 0.04);
  const bob = p >= 1 ? Math.sin(t * 1.6) * 8 : 0;
  return (
    <g>
      {izler.map((u, i) => {
        const [ix, iy] = nokta(u);
        return <circle key={i} cx={ix} cy={iy} r="5" fill={K.altin} opacity={0.35 + 0.5 * u} />;
      })}
      <KagitUcak x={x} y={y + bob} s={1.05} aci={p >= 1 ? 4 + Math.sin(t * 1.3) * 3 : aci - 18} />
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
};
