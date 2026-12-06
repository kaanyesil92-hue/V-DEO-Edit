import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";

type Bos = Record<string, never>;
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);

/**
 * Yumuşak geçiş: çıkan sahne hafif büyüyerek bulanıklaşıp kaybolur, ardından
 * giren sahne bulanıktan nete gelir (sıralı, üst üste binme yok). Sert kesme yerine her yerde bu kullanılır.
 */
const YumusakGecis: React.FC<TransitionPresentationComponentProps<Bos>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  // Sıralı: önce çıkan sahne tamamen çekilir, sonra giren gelir – iki sahne üst üste binmez
  // (ekranda tek ana nesne; bulanık çift yazı yok).
  const cikan = presentationDirection === "exiting";
  const ham = cikan ? presentationProgress / 0.5 : (presentationProgress - 0.45) / 0.55;
  const q = yumusak(Math.max(0, Math.min(1, ham)));
  const opaklik = cikan ? 1 - q : q;
  const bulanik = (1 - opaklik) * 10;
  const olcek = cikan ? 1 + q * 0.03 : 0.97 + q * 0.03;
  return (
    <AbsoluteFill style={{ opacity: opaklik, filter: `blur(${bulanik}px)`, scale: String(olcek) }}>
      {children}
    </AbsoluteFill>
  );
};

export const yumusakGecis = (): TransitionPresentation<Bos> => ({ component: YumusakGecis, props: {} });
