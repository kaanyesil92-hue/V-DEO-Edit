import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { RENK } from "../tema";
import { KelimeKelime, kelimeSayisi } from "./Yazi";
import { useOlcek } from "./Cerceve";

/** Referans tarzın yazı ölçüleri (1080 genişlik). */
export const IKILI = { ust: 42, ana: 60, satirAraligi: 1.22 } as const;

/**
 * İKİ KATLI YAZI – referans videoların imza düzeni:
 * üstte gri-yeşil kısa giriş ("Demek ki…", "Peki…"), altında kalın ana cümle;
 * *vurgu* kelimeleri altın. Kelime kelime belirir, sırası gelince yumuşakça çekilir.
 */
export const IkiliYazi: React.FC<{
  ust?: string;
  ana: string;
  baslangic: number;
  /** Bu kareden itibaren yazı çekilir (sonraki adım). */
  cikis?: number | null;
  anaBoyut?: number;
}> = ({ ust, ana, baslangic, cikis = null, anaBoyut = IKILI.ana }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const anaBas = ust ? baslangic + Math.round((kelimeSayisi(ust) * 0.09 + 0.25) * fps) : baslangic;
  const git =
    cikis === null
      ? 0
      : interpolate(frame, [cikis - 8, cikis + 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.quad),
        });
  if (git >= 1 || frame < baslangic - 2) return null;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14 * o,
        opacity: 1 - git,
        translate: `0 ${-git * 18 * o}px`,
        filter: `blur(${git * 6}px)`,
      }}
    >
      {ust ? (
        <KelimeKelime metin={ust} baslangic={baslangic} boyut={IKILI.ust * o} agirlik={600} renk={RENK.ikincil} aralik={0.08} />
      ) : null}
      <KelimeKelime
        metin={ana}
        baslangic={anaBas}
        boyut={anaBoyut * o}
        agirlik={800}
        aralik={0.09}
        satirAraligi={IKILI.satirAraligi}
      />
    </div>
  );
};
