import React from "react";
import { Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import type { Sahne, Zamanlama } from "../sema";
import { sesBaslangiclari } from "../zamanlama";
import { SES } from "../tema";

/** Sahnenin seslendirme ve tilavet kayıtlarını doğru anda çalar. */
export const SahneSesi: React.FC<{ sahne: Sahne; z: Zamanlama }> = ({ sahne, z }) => {
  const { fps } = useVideoConfig();
  const b = sesBaslangiclari(sahne, z);
  const tilavet = sahne.tur === "ayet" ? sahne.tilavet : undefined;
  const ses = sahne.seslendirme?.dosya;
  return (
    <>
      {tilavet && b.tilavet !== null ? (
        <Sequence name="Tilavet" from={Math.round(b.tilavet * fps)} layout="none">
          <Audio src={staticFile(tilavet)} volume={SES.tilavet} />
        </Sequence>
      ) : null}
      {ses && b.seslendirme !== null ? (
        <Sequence name="Seslendirme" from={Math.round(b.seslendirme * fps)} layout="none">
          <Audio src={staticFile(ses)} volume={SES.seslendirme} />
        </Sequence>
      ) : null}
    </>
  );
};

/**
 * Sahnede metnin dağıtılacağı zaman penceresi (sahneye göre kare).
 * Ses varsa sesin süresi, yoksa sahnenin büyük kısmı.
 */
export const anlatimPenceresi = (sahne: Sahne, z: Zamanlama, fps: number) => {
  const b = sesBaslangiclari(sahne, z);
  if (b.seslendirme !== null && z.seslendirmeSn) {
    return { bas: Math.round(b.seslendirme * fps), sure: Math.round(z.seslendirmeSn * 0.9 * fps) };
  }
  const icerik = sahne.saniye * fps;
  return { bas: Math.round(0.35 * fps), sure: Math.round(icerik * 0.55) };
};
