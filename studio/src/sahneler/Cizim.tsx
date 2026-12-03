import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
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
  const sure = z.seslendirmeSn ? pencere.sure / 0.92 : (z.kare - bas) * 0.78;
  const baslar = agirlikliBaslangiclar(
    sahne.adimlar.map((a) => `${a.ust ?? ""} ${a.ana}`),
    bas,
    sure,
  );
  const adim = Math.max(0, baslar.filter((b) => frame >= b).length - 1);
  const Ciz = CIZIMLER[sahne.cizim];
  return (
    <GuvenliIcerik bosluk={36}>
      <div style={{ width: 760 * o, height: 608 * o }}>
        <svg viewBox="0 0 800 640" width="100%" height="100%" style={{ overflow: "visible" }}>
          <Ciz frame={frame} fps={fps} baslar={baslar} adim={adim} />
        </svg>
      </div>
      <div style={{ position: "relative", alignSelf: "stretch", height: 290 * o }}>
        {sahne.adimlar.map((a, i) => (
          <IkiliYazi key={i} ust={a.ust} ana={a.ana} baslangic={baslar[i]} cikis={i + 1 < baslar.length ? baslar[i + 1] : null} />
        ))}
      </div>
    </GuvenliIcerik>
  );
};
