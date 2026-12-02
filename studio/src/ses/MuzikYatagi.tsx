import React from "react";
import { interpolate, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { SES } from "../tema";

type Aralik = [number, number];

/** Bir aralığın etrafında yumuşak iniş/çıkış: aralık dışında 1, içinde `dip`. */
const dipCarpani = (f: number, [a, b]: Aralik, dip: number, rampa: number) =>
  interpolate(f, [a - rampa, a, b, b + rampa], [1, dip, dip, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/**
 * Fon müziği: döngüde çalar, seslendirmede kısılır (ducking),
 * Arapça tilavet sırasında TAMAMEN susar. Baştan ve sondan yumuşak açılıp kapanır.
 */
export const MuzikYatagi: React.FC<{
  dosya: string;
  seviye: number;
  konusma: Aralik[];
  tilavet: Aralik[];
  toplamKare: number;
}> = ({ dosya, seviye, konusma, tilavet, toplamKare }) => {
  const { fps } = useVideoConfig();
  const rampa = SES.rampaSn * fps;
  const oran = SES.muzikKonusma / SES.muzikTam;
  return (
    <Audio
      src={staticFile(dosya)}
      loop
      name="Fon müziği"
      volume={(f) => {
        let c = 1;
        for (const k of konusma) c = Math.min(c, dipCarpani(f, k, oran, rampa));
        // Tilavet: müziği, tilavet başlamadan önce tamamen sustur (rampa öncesinde biter).
        for (const t of tilavet) c = Math.min(c, dipCarpani(f, [t[0] - rampa * 0.2, t[1]], SES.muzikTilavet, rampa));
        const kenar = interpolate(f, [0, fps, toplamKare - 2 * fps, toplamKare - 1], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return SES.muzikTam * seviye * c * kenar;
      }}
    />
  );
};
