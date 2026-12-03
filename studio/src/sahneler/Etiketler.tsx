import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Sahne, Zamanlama } from "../sema";
import { RENK, YAZI } from "../tema";
import { BASLIK_FONT } from "../fontlar";
import { GuvenliIcerik, useOlcek } from "../bilesenler/Cerceve";
import { KelimeKelime } from "../bilesenler/Yazi";
import { Nesne } from "../bilesenler/Nesneler";
import { agirlikliBaslangiclar } from "../bilesenler/zaman";
import { anlatimPenceresi } from "../bilesenler/SahneSesi";

type P = { sahne: Extract<Sahne, { tur: "etiketler" }>; z: Zamanlama };
type Etiket = P["sahne"]["etiketler"][number];
const klamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Askıdaki etiket: ipiyle birlikte sallanarak gelir, sırası bitince düşer. */
const AskiEtiketi: React.FC<{ e: Etiket; bas: number; bit: number | null }> = ({ e, bas, bit }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const yerel = frame - bas;
  if (yerel < 0) return null;
  const t = yerel / fps;
  const giris = spring({ frame: yerel, fps, config: { damping: 15, mass: 0.9 } });
  // Sönümlenen sarkaç: asılınca sallanır, sonra durulur ama tam durmaz (sabit kare yok).
  const salinim = 16 * Math.sin(t * 3.2) * Math.exp(-t * 1.1) + 1.2 * Math.sin(t * 1.1);
  const dus = bit === null ? 0 : interpolate(frame, [bit - 4, bit + 0.55 * fps], [0, 1], { ...klamp, easing: Easing.in(Easing.quad) });
  if (dus >= 1) return null;
  const renk = e.sart ? RENK.vurgu : RENK.yazi;
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        translate: `0 ${(1 - giris) * -140 * o + dus * 520 * o}px`,
        rotate: `${salinim + dus * 28}deg`,
        transformOrigin: "50% 0%",
        opacity: Math.min(1, giris * 1.6) * (1 - dus),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ width: 4 * o, height: 70 * o, background: RENK.yazi, borderRadius: 4 }} />
      <div
        style={{
          position: "relative",
          padding: `${(e.sart ? 46 : 34) * o}px ${40 * o}px ${28 * o}px`,
          borderRadius: 22 * o,
          background: e.sart ? "#FFF6DC" : RENK.krem,
          border: `${5 * o}px solid ${renk}`,
          boxShadow: "0 22px 40px rgba(60,45,15,0.20)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6 * o,
          maxWidth: 700 * o,
        }}
      >
        {/* ip deliği */}
        <div
          style={{
            position: "absolute",
            top: 10 * o,
            left: "50%",
            translate: "-50% 0",
            width: 18 * o,
            height: 18 * o,
            borderRadius: 99,
            border: `${4 * o}px solid ${renk}`,
            background: RENK.zeminUst,
          }}
        />
        {e.sart ? (
          <div style={{ fontFamily: BASLIK_FONT, fontWeight: 800, fontSize: 28 * o, letterSpacing: 6 * o, color: RENK.vurgu }}>ŞART</div>
        ) : null}
        <div
          style={{
            fontFamily: BASLIK_FONT,
            fontWeight: 800,
            fontSize: YAZI.baslik * 0.68 * o,
            lineHeight: 1.15,
            color: renk,
            textAlign: "center",
          }}
        >
          “{e.metin}”
        </div>
      </div>
    </div>
  );
};

/**
 * ETİKETLER – ortada hiç değişmeyen tek nesne (aynı söz); altında asılı etiket
 * sürekli değişir. Yeni etiket gelince eskisi çürütülmeden düşer.
 */
export const Etiketler: React.FC<P> = ({ sahne, z }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const pencere = anlatimPenceresi(sahne, z, fps);
  const sure = z.seslendirmeSn ? pencere.sure / 0.9 : z.kare - pencere.bas - 1.6 * fps;
  const baslar = agirlikliBaslangiclar(
    sahne.etiketler.map((e) => `${e.ust ?? ""} ${e.metin} ${e.not ?? ""}`),
    Math.round(0.5 * fps),
    sure,
  );
  const n = sahne.etiketler.length;
  const aktif = Math.max(0, baslar.filter((b) => frame >= b).length - 1);

  return (
    <GuvenliIcerik bosluk={0}>
      {/* üst yazı: Önce / Sonra / Ardından … */}
      <div style={{ height: 120 * o, position: "relative", alignSelf: "stretch" }}>
        {sahne.etiketler.map((e, i) => {
          if (!e.ust) return null;
          const bit = i + 1 < n ? baslar[i + 1] : z.kare + fps;
          const g = interpolate(frame, [baslar[i], baslar[i] + 12, bit - 6, bit + 4], [0, 1, 1, 0], klamp);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                opacity: g,
                translate: `0 ${(1 - g) * 14 * o}px`,
                fontFamily: BASLIK_FONT,
                fontWeight: 800,
                fontSize: YAZI.altBaslik * 1.05 * o,
                color: e.sart ? RENK.vurgu : RENK.ikincil,
              }}
            >
              {e.ust}
            </div>
          );
        })}
      </div>
      <div style={{ height: 30 * o }} />
      <Nesne ad={sahne.merkez} boyut={330 * o} />
      {/* askı alanı */}
      <div style={{ position: "relative", alignSelf: "stretch", height: 360 * o, marginTop: -40 * o }}>
        <div
          style={{
            position: "absolute",
            top: -6 * o,
            left: "50%",
            translate: "-50% 0",
            width: 22 * o,
            height: 22 * o,
            borderRadius: 99,
            background: RENK.vurgu,
            zIndex: 2,
          }}
        />
        {sahne.etiketler.map((e, i) => (
          <AskiEtiketi key={i} e={e} bas={baslar[i]} bit={i + 1 < n ? baslar[i + 1] : null} />
        ))}
      </div>
      {/* alt not */}
      <div style={{ position: "relative", alignSelf: "stretch", height: 230 * o }}>
        {sahne.etiketler.map((e, i) => {
          if (!e.not) return null;
          const notBas = baslar[i] + Math.round(0.9 * fps);
          const bit = i + 1 < n ? baslar[i + 1] : null;
          const sol = bit === null ? 1 : interpolate(frame, [bit - 6, bit + 6], [1, 0], klamp);
          if (frame < notBas || sol <= 0 || i !== aktif) return null;
          return (
            <div key={i} style={{ position: "absolute", inset: 0, opacity: sol }}>
              <KelimeKelime metin={e.not} baslangic={notBas} boyut={YAZI.aciklama * 1.05 * o} agirlik={700} aralik={0.08} />
            </div>
          );
        })}
      </div>
    </GuvenliIcerik>
  );
};
