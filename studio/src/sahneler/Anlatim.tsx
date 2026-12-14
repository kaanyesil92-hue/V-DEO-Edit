import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Sahne, Zamanlama } from "../sema";
import { RENK, YAZI } from "../tema";
import { BASLIK_FONT, MEAL_FONT, MEAL_ITALIK_FONT, ARAPCA_FONT } from "../fontlar";
import { GuvenliIcerik, useOlcek } from "../bilesenler/Cerceve";
import { KelimeKelime, Belir } from "../bilesenler/Yazi";
import { AltinAyrac } from "../bilesenler/Susleme";
import { Nesne } from "../bilesenler/Nesneler";
import { agirlikliBaslangiclar } from "../bilesenler/zaman";
import { anlatimPenceresi } from "../bilesenler/SahneSesi";

type P<T extends Sahne["tur"]> = { sahne: Extract<Sahne, { tur: T }>; z: Zamanlama };
const klamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const NumaraRozeti: React.FC<{ n: number; boyut: number }> = ({ n, boyut }) => (
  <div
    style={{
      width: boyut,
      height: boyut,
      flex: "none",
      borderRadius: 99,
      background: RENK.madalyon,
      border: `${boyut * 0.07}px solid ${RENK.vurgu}`,
      color: RENK.krem,
      fontFamily: BASLIK_FONT,
      fontWeight: 800,
      fontSize: boyut * 0.48,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {n}
  </div>
);

/** AÇIKLAMA – başlık + (isteğe bağlı) nesne + sırayla gelen numaralı adımlar. */
export const Aciklama: React.FC<P<"aciklama">> = ({ sahne, z }) => {
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const pencere = anlatimPenceresi(sahne, z, fps);
  const parcalar = [sahne.baslik, ...sahne.maddeler];
  const baslar = agirlikliBaslangiclar(parcalar, pencere.bas, pencere.sure);
  return (
    <GuvenliIcerik bosluk={40}>
      {sahne.nesne ? <Nesne ad={sahne.nesne} boyut={240 * o} /> : null}
      <KelimeKelime metin={sahne.baslik} baslangic={baslar[0]} boyut={YAZI.baslik * 0.9 * o} agirlik={900} />
      {sahne.maddeler.length ? <AltinAyrac baslangic={baslar[0] + 10} genislik={360 * o} /> : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 26 * o, alignSelf: "stretch" }}>
        {sahne.maddeler.map((m, i) => (
          <Belir key={i} baslangic={baslar[i + 1]} style={{ display: "flex", alignItems: "center", gap: 24 * o }}>
            {sahne.numarali ? <NumaraRozeti n={i + 1} boyut={72 * o} /> : null}
            <KelimeKelime
              metin={m}
              baslangic={baslar[i + 1]}
              boyut={YAZI.aciklama * 1.1 * o}
              agirlik={600}
              hiza="left"
              satirAraligi={1.25}
              style={{ flex: 1 }}
            />
          </Belir>
        ))}
      </div>
      {sahne.not ? (
        <Belir baslangic={baslar[0] + 15}>
          <div style={{ fontFamily: MEAL_ITALIK_FONT, fontStyle: "italic", fontSize: YAZI.not * o, color: RENK.ikincil, textAlign: "center" }}>
            {sahne.not}
          </div>
        </Belir>
      ) : null}
    </GuvenliIcerik>
  );
};

/** ALINTI – büyük tırnak, (isteğe bağlı) Arapça, kelime kelime söz, kaynak. */
export const Alinti: React.FC<P<"alinti">> = ({ sahne, z }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const pencere = anlatimPenceresi(sahne, z, fps);
  const tirnak = interpolate(frame, [0, 0.8 * fps], [0, 1], klamp);
  return (
    <GuvenliIcerik bosluk={36}>
      <div style={{ fontFamily: MEAL_FONT, fontSize: 220 * o, lineHeight: 0.6, height: 120 * o, color: RENK.vurgu, opacity: 0.85 * tirnak, scale: String(0.8 + 0.2 * tirnak) }}>“</div>
      {sahne.arapca ? (
        <Belir baslangic={6}>
          <div dir="rtl" lang="ar" style={{ fontFamily: ARAPCA_FONT, fontSize: YAZI.arapca * 0.85 * o, color: RENK.vurgu, textAlign: "center", lineHeight: 1.9 }}>
            {sahne.arapca}
          </div>
        </Belir>
      ) : null}
      <KelimeKelime
        metin={sahne.metin}
        baslangic={pencere.bas}
        aralik={Math.min(0.12, pencere.sure / fps / Math.max(1, sahne.metin.split(/\s+/).length))}
        boyut={YAZI.altBaslik * 1.2 * o}
        font={MEAL_FONT}
        agirlik={600}
        satirAraligi={1.3}
      />
      {sahne.kaynak ? (
        <Belir baslangic={pencere.bas + pencere.sure}>
          <div style={{ fontFamily: BASLIK_FONT, fontWeight: 600, fontSize: YAZI.not * o, color: RENK.ikincil }}>{sahne.kaynak}</div>
        </Belir>
      ) : null}
    </GuvenliIcerik>
  );
};

/** Karta basılan damga: büyükten küçülerek "pat" diye iner, sonra hafifçe nefes alır. */
const KartDamgasi: React.FC<{ metin: string; bas: number; o: number }> = ({ metin, bas, o }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < bas) return null;
  const q = spring({ frame: frame - bas, fps, config: { damping: 11, mass: 0.5 } });
  const t = frame / fps;
  return (
    <div
      style={{
        position: "absolute",
        right: 22 * o,
        top: "50%",
        translate: "0 -50%",
        rotate: "-10deg",
        scale: String((1.9 - 0.9 * q) * (1 + 0.035 * Math.sin(t * 3))),
        opacity: Math.min(1, q * 1.6),
        padding: `${6 * o}px ${16 * o}px`,
        borderRadius: 14 * o,
        border: `${5 * o}px double ${RENK.vurgu}`,
        background: "#F6E2AE",
        fontFamily: BASLIK_FONT,
        fontWeight: 900,
        fontSize: 40 * o,
        letterSpacing: 2 * o,
        color: RENK.vurgu,
        boxShadow: "0 8px 18px rgba(120,80,10,0.22)",
      }}
    >
      {metin}
    </div>
  );
};

/** DERSLER – en çok üç kart; her kartta kısa başlık ve tek cümle. */
export const Dersler: React.FC<P<"dersler">> = ({ sahne, z }) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const o = useOlcek();
  const t = frame / fps;
  const pencere = anlatimPenceresi(sahne, z, fps);
  const baslar = agirlikliBaslangiclar(
    [sahne.baslik, ...sahne.maddeler.map((m) => `${m.baslik} ${m.cumle}`)],
    pencere.bas,
    pencere.sure,
  );
  return (
    <GuvenliIcerik bosluk={34}>
      {/* Başlık da hafifçe nefes alır: ilk kart gelene kadar sabit kare kalmaz. */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          translate: `0px ${Math.sin(t * 1.3) * 10 * o}px`,
          scale: String(1 + 0.025 * Math.sin(t * 0.9)),
        }}
      >
        <KelimeKelime metin={sahne.baslik} baslangic={baslar[0]} boyut={YAZI.altBaslik * 1.05 * o} agirlik={900} />
        <AltinAyrac baslangic={baslar[0] + 8} genislik={360 * o} />
      </div>
      {sahne.maddeler.map((m, i) => {
        // Kartlar hafifçe süzülür; okunan kart öne çıkar, öncekiler biraz geri çekilir.
        const sonraki = baslar[i + 2];
        const geri = sonraki === undefined ? 0 : interpolate(frame, [sonraki, sonraki + 0.5 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
        <div
          key={i}
          style={{
            alignSelf: "stretch",
            translate: `${Math.sin(t * 0.8 + i * 2.1) * 7 * o}px ${Math.sin(t * 1.1 + i * 1.7) * 13 * o}px`,
            scale: String(1 - 0.03 * geri),
            opacity: 1 - 0.3 * geri,
          }}
        >
        <Belir
          baslangic={baslar[i + 1]}
          kayma={30}
          style={{
            alignSelf: "stretch",
            position: "relative",
            display: "flex",
            gap: 26 * o,
            alignItems: "flex-start",
            padding: `${28 * o}px ${30 * o}px`,
            borderRadius: 28 * o,
            background: "rgba(255,253,246,0.78)",
            borderLeft: `${8 * o}px solid ${RENK.vurgu}`,
            boxShadow: "0 14px 34px rgba(90,70,30,0.12)",
          }}
        >
          <NumaraRozeti n={i + 1} boyut={58 * o} />
          {sahne.damga ? <KartDamgasi metin={sahne.damga} bas={baslar[i + 1] + Math.round(0.55 * fps)} o={o} /> : null}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 * o }}>
            <div style={{ fontFamily: BASLIK_FONT, fontWeight: 800, fontSize: YAZI.aciklama * o, color: RENK.vurgu }}>{m.baslik}</div>
            <div style={{ fontFamily: BASLIK_FONT, fontWeight: 500, fontSize: YAZI.aciklama * 0.96 * o, color: RENK.yazi, lineHeight: 1.3 }}>{m.cumle}</div>
          </div>
        </Belir>
        </div>
        );
      })}
    </GuvenliIcerik>
  );
};
