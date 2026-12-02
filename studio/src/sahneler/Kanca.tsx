import React from "react";
import { useVideoConfig } from "remotion";
import type { Sahne, Zamanlama } from "../sema";
import { YAZI } from "../tema";
import { GuvenliIcerik, useOlcek } from "../bilesenler/Cerceve";
import { KelimeKelime } from "../bilesenler/Yazi";
import { Etiket } from "../bilesenler/Susleme";
import { Nesne } from "../bilesenler/Nesneler";
import { agirlikliBaslangiclar } from "../bilesenler/zaman";
import { anlatimPenceresi } from "../bilesenler/SahneSesi";

type P<T extends Sahne["tur"]> = { sahne: Extract<Sahne, { tur: T }>; z: Zamanlama };

/**
 * KANCA – ilk 3 saniyenin merak sorusu. İlk kelime 0,15 sn'de ekranda olmalı:
 * kaydıran parmak durmadan önce bir şey görmeli.
 */
export const Kanca: React.FC<P<"kanca">> = ({ sahne, z }) => {
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const pencere = anlatimPenceresi(sahne, z, fps);
  // Kanca hızlı açılır: ilk satır hemen, diğerleri sese/kelimeye göre.
  const baslar = agirlikliBaslangiclar(sahne.satirlar, Math.min(pencere.bas, Math.round(0.15 * fps)), pencere.sure);
  return (
    <GuvenliIcerik bosluk={44}>
      {sahne.nesne ? <Nesne ad={sahne.nesne} boyut={340 * o} baslangic={Math.round(0.1 * fps)} /> : null}
      {sahne.ustEtiket ? <Etiket metin={sahne.ustEtiket} boyut={YAZI.etiket * o} /> : null}
      {sahne.satirlar.map((s, i) => (
        <KelimeKelime
          key={i}
          metin={s}
          baslangic={baslar[i]}
          aralik={0.07}
          boyut={(i === 0 ? YAZI.kanca : YAZI.baslik * 0.85) * o}
          agirlik={i === 0 ? 900 : 700}
        />
      ))}
    </GuvenliIcerik>
  );
};
