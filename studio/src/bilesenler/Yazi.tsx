import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { KELIME_ARALIK_SN, RENK } from "../tema";
import { BASLIK_FONT } from "../fontlar";

type Parca = { kelime: string; vurgu: boolean; ek?: string };

/** "*altın* kelime\nikinci satır" → satır satır kelimeler. */
export const ayristir = (metin: string): Parca[][] =>
  metin.split("\n").map((satir) => {
    const out: Parca[] = [];
    let vurgu = false;
    let yapisik = false; // bir önceki parça boşluksuz bitti mi ("*şart*." → "." yapışır)
    for (const tok of satir.split(/(\*)/)) {
      if (tok === "*") {
        vurgu = !vurgu;
        continue;
      }
      const kelimeler = tok.split(/\s+/);
      kelimeler.forEach((k, i) => {
        if (!k) return;
        if (i === 0 && yapisik && out.length && !vurgu)
          out[out.length - 1].ek = (out[out.length - 1].ek ?? "") + k;
        else out.push({ kelime: k, vurgu });
      });
      yapisik = tok.length > 0 && !/\s$/.test(tok);
    }
    return out;
  });

/** Yıldızları atılmış düz metin (altyazı / denetim için). */
export const duzMetin = (metin: string) => metin.replace(/\*/g, "");

export const kelimeSayisi = (metin: string) => ayristir(metin).flat().length;

const yumusak = Easing.bezier(0.16, 1, 0.3, 1);

type Props = {
  metin: string;
  /** Yazının başlayacağı kare (sahneye göre). */
  baslangic?: number;
  /** Kelimeler arası gecikme (saniye). */
  aralik?: number;
  boyut: number;
  renk?: string;
  vurguRenk?: string;
  font?: string;
  agirlik?: number;
  hiza?: "center" | "left" | "right";
  satirAraligi?: number;
  harfAraligi?: number;
  buyukHarf?: boolean;
  /** Tüm kelimeler bitince yazının yavaşça soluklaşacağı kare (isteğe bağlı). */
  bitis?: number;
  style?: React.CSSProperties;
};

/**
 * Kelime kelime beliren kinetik yazı: her kelime bulanıktan nete, aşağıdan yukarı gelir.
 * *Vurgu* kelimeleri altın renkte belirir ve altına ince bir çizgi süzülür.
 */
export const KelimeKelime: React.FC<Props> = ({
  metin,
  baslangic = 0,
  aralik = KELIME_ARALIK_SN,
  boyut,
  renk = RENK.yazi,
  vurguRenk = RENK.vurgu,
  font = BASLIK_FONT,
  agirlik = 800,
  hiza = "center",
  satirAraligi = 1.18,
  harfAraligi = 0,
  buyukHarf = false,
  bitis,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const satirlar = ayristir(
    buyukHarf ? metin.toLocaleUpperCase("tr-TR") : metin,
  );
  const sure = Math.round(0.55 * fps);
  let sira = 0;
  const cikis =
    bitis === undefined
      ? 1
      : interpolate(frame, [bitis, bitis + 0.5 * fps], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  return (
    <div
      style={{
        fontFamily: font,
        fontSize: boyut,
        fontWeight: agirlik,
        color: renk,
        lineHeight: satirAraligi,
        letterSpacing: harfAraligi,
        textAlign: hiza,
        opacity: cikis,
        ...style,
      }}
    >
      {satirlar.map((satir, si) => (
        <div
          key={si}
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent:
              hiza === "center"
                ? "center"
                : hiza === "left"
                  ? "flex-start"
                  : "flex-end",
            columnGap: boyut * 0.26,
          }}
        >
          {satir.map((p, ki) => {
            const bas = baslangic + Math.round(sira++ * aralik * fps);
            const ilerleme = interpolate(frame, [bas, bas + sure], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: yumusak,
            });
            const cizgi = interpolate(
              frame,
              [bas + sure * 0.6, bas + sure * 1.6],
              [0, 1],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: yumusak,
              },
            );
            return (
              <span
                key={ki}
                style={{
                  position: "relative",
                  display: "inline-block",
                  opacity: ilerleme,
                  translate: `0 ${(1 - ilerleme) * boyut * 0.35}px`,
                  filter: `blur(${(1 - ilerleme) * 10}px)`,
                  color: p.vurgu ? vurguRenk : undefined,
                }}
              >
                <span style={{ position: "relative" }}>
                  {p.kelime}
                  {p.vurgu ? (
                    <span
                      style={{
                        position: "absolute",
                        left: 0,
                        bottom: -boyut * 0.06,
                        height: Math.max(3, boyut * 0.06),
                        width: `${cizgi * 100}%`,
                        borderRadius: 4,
                        background: `linear-gradient(90deg, ${RENK.vurguAcik}, ${vurguRenk})`,
                      }}
                    />
                  ) : null}
                </span>
                {p.ek ? <span style={{ color: renk }}>{p.ek}</span> : null}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Tek blok halinde yumuşak beliren yazı (kaynak notu, etiket vb.). */
export const Belir: React.FC<{
  baslangic?: number;
  sure?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  kayma?: number;
}> = ({ baslangic = 0, sure = 18, children, style, kayma = 18 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [baslangic, baslangic + sure], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: yumusak,
  });
  return (
    <div
      style={{
        opacity: p,
        translate: `0 ${(1 - p) * kayma}px`,
        filter: `blur(${(1 - p) * 6}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
