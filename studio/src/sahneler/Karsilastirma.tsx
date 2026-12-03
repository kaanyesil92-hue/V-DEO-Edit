import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Sahne, Zamanlama } from "../sema";
import { RENK, YAZI } from "../tema";
import { BASLIK_FONT } from "../fontlar";
import { GuvenliIcerik, useOlcek } from "../bilesenler/Cerceve";
import { Belir, KelimeKelime } from "../bilesenler/Yazi";
import { Etiket } from "../bilesenler/Susleme";
import { Nesne } from "../bilesenler/Nesneler";
import { agirlikliBaslangiclar } from "../bilesenler/zaman";
import { anlatimPenceresi } from "../bilesenler/SahneSesi";

type P = { sahne: Extract<Sahne, { tur: "karsilastirma" }>; z: Zamanlama };
const klamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * KARŞILAŞTIRMA – iki tutumu üst üste kartlarla ayırır (olumlu altın ✔, olumsuz gri),
 * sonda kartlar soluklaşır ve tek bir soru ekranın odağı olur.
 */
export const Karsilastirma: React.FC<P> = ({ sahne, z }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const pencere = anlatimPenceresi(sahne, z, fps);
  const parcalar = [
    sahne.ust ?? "",
    ...sahne.kartlar.map((k) => `${k.baslik} ${k.cumle}`),
    ...(sahne.soru ? [sahne.soru] : []),
  ];
  const sure = z.seslendirmeSn ? pencere.sure / 0.9 : (z.kare - pencere.bas) * 0.75;
  const baslar = agirlikliBaslangiclar(parcalar, pencere.bas, sure);
  const soruBas = sahne.soru ? baslar[3] : null;
  const soluk = soruBas === null ? 1 : interpolate(frame, [soruBas - 6, soruBas + 12], [1, 0], klamp);
  const kartKayma = soruBas === null ? 0 : interpolate(frame, [soruBas - 6, soruBas + 14], [0, -1], klamp);

  return (
    <GuvenliIcerik bosluk={30}>
      {sahne.ust ? (
        <div style={{ opacity: soluk }}>
          <Etiket metin={sahne.ust} baslangic={baslar[0]} boyut={YAZI.etiket * o} />
        </div>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 28 * o, alignSelf: "stretch", opacity: soluk, scale: String(1 + kartKayma * 0.06) }}>
        {sahne.kartlar.map((k, i) => (
          <Belir
            key={i}
            baslangic={baslar[i + 1]}
            kayma={34}
            style={{
              display: "flex",
              gap: 26 * o,
              alignItems: "center",
              padding: `${30 * o}px ${32 * o}px`,
              borderRadius: 30 * o,
              background: k.olumlu ? "rgba(255,253,246,0.9)" : "rgba(236,234,226,0.85)",
              border: `${4 * o}px solid ${k.olumlu ? RENK.vurgu : RENK.gri}`,
              boxShadow: "0 16px 36px rgba(90,70,30,0.12)",
            }}
          >
            <div style={{ flex: "none" }}>
              <Nesne ad={k.olumlu ? "tik" : "carpi"} boyut={120 * o} baslangic={baslar[i + 1]} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 * o }}>
              <div style={{ fontFamily: BASLIK_FONT, fontWeight: 900, fontSize: YAZI.altBaslik * 0.95 * o, color: k.olumlu ? RENK.vurgu : "#6B6B64" }}>
                {k.baslik}
              </div>
              <div style={{ fontFamily: BASLIK_FONT, fontWeight: 600, fontSize: YAZI.aciklama * 0.9 * o, color: RENK.yazi, lineHeight: 1.28 }}>
                {k.cumle}
              </div>
            </div>
          </Belir>
        ))}
      </div>
      {sahne.soru && soruBas !== null ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: "50%", translate: `0 -50%`, padding: `0 ${10 * o}px` }}>
          <KelimeKelime metin={sahne.soru} baslangic={soruBas} boyut={YAZI.baslik * 0.82 * o} agirlik={900} aralik={0.1} />
        </div>
      ) : null}
    </GuvenliIcerik>
  );
};
