import React from "react";
import { useVideoConfig } from "remotion";
import type { Sahne, Zamanlama } from "../sema";
import { RENK, YAZI } from "../tema";
import { MEAL_ITALIK_FONT } from "../fontlar";
import { GuvenliIcerik, useOlcek } from "../bilesenler/Cerceve";
import { Belir, KelimeKelime } from "../bilesenler/Yazi";
import { AltinAyrac } from "../bilesenler/Susleme";
import { Nesne } from "../bilesenler/Nesneler";
import { agirlikliBaslangiclar } from "../bilesenler/zaman";
import { anlatimPenceresi } from "../bilesenler/SahneSesi";

type P = { sahne: Extract<Sahne, { tur: "sonuc" }>; z: Zamanlama };

/**
 * SONUÇ – videonun bıraktığı tek cümle; altında ince altın ayraç ve sonraki âyete
 * merak köprüsü (italik). Akışta açıklamadan sonra, derslerden önce gelir.
 */
export const Sonuc: React.FC<P> = ({ sahne, z }) => {
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const pencere = anlatimPenceresi(sahne, z, fps);
  const parcalar = [sahne.cumle, ...(sahne.kopru ? [sahne.kopru] : [])];
  const sure = z.seslendirmeSn ? pencere.sure / 0.9 : (z.kare - pencere.bas) * 0.6;
  const baslar = agirlikliBaslangiclar(parcalar, pencere.bas, sure);
  return (
    <GuvenliIcerik bosluk={46}>
      {sahne.nesne ? <Nesne ad={sahne.nesne} boyut={280 * o} baslangic={Math.round(0.1 * fps)} /> : null}
      <KelimeKelime metin={sahne.cumle} baslangic={baslar[0]} boyut={YAZI.baslik * 0.9 * o} agirlik={900} aralik={0.1} />
      {sahne.kopru ? (
        <>
          <AltinAyrac baslangic={baslar[1] - Math.round(0.3 * fps)} genislik={320 * o} />
          <Belir baslangic={baslar[1]} kayma={20}>
            <div
              style={{
                fontFamily: MEAL_ITALIK_FONT,
                fontStyle: "italic",
                fontWeight: 500,
                fontSize: YAZI.altBaslik * 0.95 * o,
                color: RENK.ikincil,
                textAlign: "center",
                lineHeight: 1.3,
              }}
            >
              {sahne.kopru}
            </div>
          </Belir>
        </>
      ) : null}
    </GuvenliIcerik>
  );
};
