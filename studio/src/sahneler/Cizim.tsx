import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Sahne, Zamanlama } from "../sema";
import { GuvenliIcerik, useOlcek } from "../bilesenler/Cerceve";
import { IkiliYazi } from "../bilesenler/IkiliYazi";
import { CIZIMLER } from "../bilesenler/cizimler";
import { agirlikliBaslangiclar } from "../bilesenler/zaman";
import { anlatimPenceresi } from "../bilesenler/SahneSesi";

type P = { sahne: Extract<Sahne, { tur: "cizim" }>; z: Zamanlama };

/**
 * ÇİZİM – referans tarzın ana sahnesi: üstte sahneye özel illüstrasyon,
 * altında iki katlı yazı. Adımlar sese (yoksa kelime sayısına) göre dağılır;
 * illüstrasyon adım değiştikçe durum değiştirir.
 */
export const Cizim: React.FC<P> = ({ sahne, z }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const pencere = anlatimPenceresi(sahne, z, fps);
  const bas = sahne.rol === "kanca" ? Math.min(pencere.bas, Math.round(0.15 * fps)) : pencere.bas;
  const sure = z.seslendirmeSn ? pencere.sure / 0.92 : (z.kare - bas) * 0.86;
  const baslar = agirlikliBaslangiclar(
    sahne.adimlar.map((a) => `${a.ust ?? ""} ${a.ana}`),
    bas,
    sure,
    3, // kısa adımlar da okunacak kadar kalsın
    2, // her adıma sabit pay (giriş/çıkış animasyonu)
    sahne.adimlar.map((a) => a.pay ?? 0),
  );
  const adim = Math.max(0, baslar.filter((b) => frame >= b).length - 1);
  const Ciz = CIZIMLER[sahne.cizim];
  // cizimAdim: önceki durumlar çok önce başlamış sayılır → baştan bitmiş görünür.
  const onceki = Array.from({ length: sahne.cizimAdim }, (_, i) => -10 * fps + i);
  const cizBaslar = [...onceki, ...baslar];
  // Kamera: sahne boyunca yavaş yaklaşma + hafif salınım; her yeni adımda küçük bir "nefes".
  const t = frame / fps;
  const itme = interpolate(frame, [0, z.kare], [1, 1.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const nefes = baslar.slice(1).reduce((acc, b) => {
    if (frame < b) return acc;
    const q = spring({ frame: frame - b, fps, config: { damping: 9, mass: 0.6 } });
    return acc + 0.025 * Math.sin(Math.min(1, q) * Math.PI);
  }, 0);
  const olcek = itme + nefes;
  const dx = Math.sin(t * 0.45) * 8;
  const dy = Math.cos(t * 0.38) * 6;
  const kamera = `translate(${400 + dx} ${320 + dy}) scale(${olcek}) translate(-400 -320)`;
  return (
    <GuvenliIcerik bosluk={36}>
      <div style={{ width: 760 * o * sahne.cizimOlcek, height: 608 * o * sahne.cizimOlcek }}>
        <svg viewBox="0 0 800 640" width="100%" height="100%" style={{ overflow: "visible" }}>
          <g transform={kamera}>
            <Ciz frame={frame} fps={fps} baslar={cizBaslar} adim={adim + sahne.cizimAdim} />
          </g>
        </svg>
      </div>
      <div style={{ position: "relative", alignSelf: "stretch", height: 330 * o }}>
        {sahne.adimlar.map((a, i) => (
          <IkiliYazi key={i} ust={a.ust} ana={a.ana} baslangic={baslar[i]} cikis={i + 1 < baslar.length ? baslar[i + 1] : null} />
        ))}
      </div>
    </GuvenliIcerik>
  );
};
