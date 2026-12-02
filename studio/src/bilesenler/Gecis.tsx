import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";

type Bos = Record<string, never>;
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);

/**
 * Yumuşak geçiş: çıkan sahne hafif büyüyerek bulanıklaşıp kaybolur,
 * giren sahne bulanıktan nete gelir. Sert kesme yerine her yerde bu kullanılır.
 */
const YumusakGecis: React.FC<TransitionPresentationComponentProps<Bos>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const p = yumusak(presentationProgress);
  const cikan = presentationDirection === "exiting";
  const opaklik = cikan ? 1 - p : p;
  const bulanik = cikan ? p * 12 : (1 - p) * 12;
  const olcek = cikan ? 1 + p * 0.035 : 0.97 + p * 0.03;
  return (
    <AbsoluteFill style={{ opacity: opaklik, filter: `blur(${bulanik}px)`, scale: String(olcek) }}>
      {children}
    </AbsoluteFill>
  );
};

export const yumusakGecis = (): TransitionPresentation<Bos> => ({ component: YumusakGecis, props: {} });
