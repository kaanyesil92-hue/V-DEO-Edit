import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import type { Sahne, Zamanlama } from "../sema";
import { RENK, YAZI } from "../tema";
import { GuvenliIcerik, useOlcek } from "../bilesenler/Cerceve";
import { KelimeKelime } from "../bilesenler/Yazi";
import { Nesne } from "../bilesenler/Nesneler";
import { agirlikliBaslangiclar } from "../bilesenler/zaman";
import { anlatimPenceresi } from "../bilesenler/SahneSesi";

type P = { sahne: Extract<Sahne, { tur: "zincir" }>; z: Zamanlama };

const klamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Üstte zincir halkaları: kaçıncı adımda olduğumuzu sayı yazmadan gösterir. */
const Halkalar: React.FC<{ n: number; baslar: number[] }> = ({ n, baslar }) => {
  const frame = useCurrentFrame();
  const o = useOlcek();
  const r = 16 * o;
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      {Array.from({ length: n }).map((_, i) => {
        const p = interpolate(frame, [baslar[i], baslar[i] + 12], [0, 1], klamp);
        return (
          <React.Fragment key={i}>
            {i > 0 ? (
              <div style={{ width: 34 * o, height: 3 * o, background: RENK.vurgu, opacity: 0.25 + 0.75 * p }} />
            ) : null}
            <div
              style={{
                width: r * 2,
                height: r * 2,
                borderRadius: 99,
                border: `${3 * o}px solid ${RENK.vurgu}`,
                background: p > 0.5 ? RENK.vurgu : "transparent",
                opacity: 0.35 + 0.65 * p,
              }}
            />
          </React.Fragment>
        );
      })}
    </div>
  );
};

/**
 * ZİNCİR – "…varsa, … var" mantık zinciri. Ekranda aynı anda tek cümle ve tek nesne;
 * her adım bir öncekinin yerine yumuşakça geçer.
 */
export const Zincir: React.FC<P> = ({ sahne, z }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const pencere = anlatimPenceresi(sahne, z, fps);
  const sure = z.seslendirmeSn ? pencere.sure / 0.9 : z.kare - pencere.bas - fps;
  const baslar = agirlikliBaslangiclar(sahne.adimlar.map((a) => a.metin), pencere.bas, sure);
  const n = sahne.adimlar.length;

  return (
    <AbsoluteFill>
      <GuvenliIcerik hizala="flex-start">
        <Halkalar n={n} baslar={baslar} />
      </GuvenliIcerik>
      {sahne.adimlar.map((adim, i) => {
        const bas = baslar[i];
        const sonMu = i === n - 1;
        const bit = sonMu ? z.kare : baslar[i + 1];
        const cikis = sonMu
          ? 1
          : interpolate(frame, [bit - 0.35 * fps, bit + 0.1 * fps], [1, 0], { ...klamp, easing: Easing.in(Easing.cubic) });
        return (
          <Sequence key={i} from={bas} durationInFrames={bit - bas + Math.round(0.2 * fps)} name={`Adım ${i + 1}`}>
            <AbsoluteFill style={{ opacity: cikis, translate: `0 ${(1 - cikis) * -40 * o}px`, filter: `blur(${(1 - cikis) * 8}px)` }}>
              <GuvenliIcerik bosluk={56}>
                {adim.nesne ? <Nesne ad={adim.nesne} boyut={320 * o} /> : null}
                <KelimeKelime
                  metin={adim.metin}
                  boyut={(sonMu ? YAZI.baslik * 1.1 : YAZI.altBaslik * 1.4) * o}
                  agirlik={sonMu ? 900 : 800}
                  aralik={0.08}
                />
              </GuvenliIcerik>
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
